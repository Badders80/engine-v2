-- is compiled once at checkout-open (after acceptance, before Stripe binding),
-- frozen with the checkout row, and copied INTO the sale inside
-- `record_sale_atomically`. A sale without its exact PDF bytes is
-- unrepresentable; the bytes are re-hashed inside the transaction and refused
-- when they disagree with the stored hash. Contract ids follow the durable
-- sale record (MODEL.md): `ES-DSL-YYYY-NNNNNN`, allocated before the PDF
-- renders. The local pilot stores the bytes in the DB; immutable object
-- storage + object key is Sprint 5's promotion.

alter table public.checkout_sessions
  add column if not exists contract_id text,
  add column if not exists executed_pack_pdf bytea,
  add column if not exists executed_pack_pdf_hash text;

alter table public.sales
  add column if not exists contract_id text not null default 'ES-DSL-0000-000000',
  add column if not exists executed_pack_pdf bytea,
  add column if not exists executed_pack_pdf_hash text;

alter table public.sales
  alter column executed_pack_pdf set not null,
  alter column executed_pack_pdf_hash set not null;

-- Enforce the durable-sale-record identity: one contract id, ever.
alter table public.sales
  add constraint sales_contract_id_unique unique (contract_id);
alter table public.checkout_sessions
  add constraint checkout_sessions_contract_id_unique unique (contract_id);

create table if not exists public.sale_followups (
  id uuid primary key default gen_random_uuid(),
  -- FK deliberately omitted: TRUNCATE-probe semantics on sales must stay
  -- append-only (FK checks abort before triggers). The writer is the only
  -- path that creates rows here.
  sale_id uuid not null,
  kind text not null
    check (kind in ('confirmation_email', 'investor_pack_delivery', 'proof_of_address')),
  attachment_sha256 text,
  status text not null
    check (status in ('pending', 'sent', 'failed', 'requested-pending-manual')),
  requested_at timestamptz,
  sent_at timestamptz,
  resend_message_id text,
  operator text,
  evidence_path text,
  created_at timestamptz not null default now(),
  unique (sale_id, kind)
);

alter table public.sale_followups enable row level security;

grant select, update on public.sale_followups to service_role;
grant select on public.sale_followups to authenticated;

-- The owner sees the follow-ups of their own sale, joined through the owning
-- sale row (no unspecified owner lookup).
create policy sale_followups_read_own
  on public.sale_followups
  for select
  using (
    exists (
      select 1 from public.sales s
       where s.id = sale_id
         and s.user_id = auth.uid()
    )
  );

create or replace function public.record_sale_atomically(
  p_checkout_id uuid,
  p_stripe_session_id text,
  p_stripe_amount_total_cents integer,
  p_stripe_currency text,
  p_stripe_identity_id text default null
)
returns table (outcome text, sale public.sales, reason text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_checkout public.checkout_sessions;
  v_dsl public.dsls;
  v_existing public.sales;
  v_sale public.sales;
  v_pack_digest text;
  v_reason text;
  v_sold numeric(5, 2);
  v_term_start date;
  v_term_months integer;
  v_model public.payment_model;
  v_expected_cents numeric;
begin
  if p_stripe_session_id is null or btrim(p_stripe_session_id) = '' then
    raise exception 'record_sale_atomically: a Stripe session id is required'
      using errcode = '23514';
  end if;

  -- 1. Resolve and lock the checkout row. The lock is the serialisation
  --    point for a replayed webhook and for a concurrent claim.
  if p_checkout_id is not null then
    select c.* into v_checkout
      from public.checkout_sessions c
     where c.id = p_checkout_id
       for update;
  end if;

  if v_checkout.id is null then
    select c.* into v_checkout
      from public.checkout_sessions c
     where c.stripe_session_id = p_stripe_session_id
       for update;
  end if;

  -- 2. Idempotency, read after the lock so a replay sees the committed sale.
  select s.* into v_existing
    from public.sales s
   where s.stripe_session_id = p_stripe_session_id;

  if v_existing.id is not null then
    return query select 'idempotent_replay'::text, v_existing, null::text;
    return;
  end if;

  -- 3. Nothing bound: the money is real, but no contract can be written.
  if v_checkout.id is null then
    return query select
      'paid_unfulfilled'::text,
      null::public.sales,
      'no checkout session is bound to this Stripe session; no sale was written'::text;
    return;
  end if;

  if v_checkout.status = 'completed' then
    return query select
      'paid_unfulfilled'::text,
      null::public.sales,
      format('checkout %s is already completed but no sale records this Stripe session', v_checkout.id);
    return;
  end if;

  if v_checkout.status = 'paid_unfulfilled' then
    return query select
      'paid_unfulfilled'::text,
      null::public.sales,
      format('checkout %s is already marked paid_unfulfilled', v_checkout.id);
    return;
  end if;

  -- 4. The executed pack is the sale's precondition: byte/hash agreement is
  --    recomputed inside this transaction and a mismatch is refused.
  if v_checkout.executed_pack_pdf is null
     or v_checkout.executed_pack_pdf_hash is null
     or v_checkout.contract_id is null
     or btrim(v_checkout.contract_id) = '' then
    v_reason := format('checkout %s has no frozen executed Investor Pack; no sale was written', v_checkout.id);
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status in ('open', 'expired', 'released');
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  v_pack_digest := encode(extensions.digest(v_checkout.executed_pack_pdf, 'sha256'), 'hex');
  if v_pack_digest <> v_checkout.executed_pack_pdf_hash then
    raise exception 'checkout % executed_pack_pdf digest mismatch: refusing the sale', v_checkout.id
      using errcode = '23514';
  end if;

  -- 5. Money checks. A wrong currency or amount is never a sale.
  v_reason := null;

  if p_stripe_currency is null or lower(btrim(p_stripe_currency)) <> 'nzd' then
    v_reason := format(
      'checkout %s was charged in %s, not nzd; no sale was written',
      v_checkout.id, coalesce(p_stripe_currency, 'no currency')
    );
  elsif p_stripe_amount_total_cents is null
        or p_stripe_amount_total_cents <> round(v_checkout.amount_nzd * 100)::integer then
    v_reason := format(
      'checkout %s: Stripe reports %s cents but the bound quote is %s cents; no sale was written',
      v_checkout.id,
      coalesce(p_stripe_amount_total_cents::text, 'no amount'),
      round(v_checkout.amount_nzd * 100)::integer
    );
  end if;

  if v_reason is not null then
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status in ('open', 'expired', 'released');
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 6. Only an open hold may become a sale.
  if v_checkout.status <> 'open' then
    v_reason := format(
      'checkout %s is %s: its stake was returned before the money arrived; no sale was written',
      v_checkout.id, v_checkout.status
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status in ('expired', 'released');
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 7. Lock the DSL and read the terms the sale freezes.
  select d.* into v_dsl from public.dsls d where d.id = v_checkout.dsl_id for update;

  if v_dsl.id is null then
    v_reason := format('dsl %s does not exist; no sale was written', v_dsl.id);
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  if v_dsl.closed_at is not null then
    v_reason := format('dsl %s is closed; no sale was written', v_dsl.id);
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  if v_dsl.status not in ('available', 'fully_allocated') then
    v_reason := format(
      'dsl %s is %s and cannot be sold; no sale was written', v_dsl.id, v_dsl.status
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 8. Oversell refusal.
  select coalesce(sum(s.stake), 0) into v_sold from public.sales s where s.dsl_id = v_dsl.id;

  if v_sold + v_checkout.stake > v_dsl.listed_stake then
    v_reason := format(
      'dsl %s has %s%% already sold and no stake remains for this %s%% sale; no sale was written',
      v_dsl.id, v_sold, v_checkout.stake
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 9. U21: sale-time start, remaining months, model, and the bound price.
  v_term_start := date_trunc('month', v_checkout.executed_date)::date;
  v_term_months := public.dsl_term_months(v_term_start, v_dsl.end_date);

  if v_term_months is null or v_term_months < 1 then
    v_reason := format(
      'dsl %s ends %s, before the sale month %s; no sale was written',
      v_dsl.id, v_dsl.end_date, to_char(v_term_start, 'YYYY-MM')
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  v_model := case
    when v_dsl.payment_model = 'upfront' or v_term_months <= 5
      then 'upfront'::public.payment_model
    else 'subscription_float'::public.payment_model
  end;

  v_expected_cents := round(
    v_dsl.retail_monthly_per_percent
    * v_checkout.stake
    * case when v_model = 'upfront' then v_term_months else 5 end
    * 100
  );

  if round(v_checkout.amount_nzd * 100) <> v_expected_cents then
    v_reason := format(
      'checkout %s binds $%s but the executed terms price $%s; no sale was written',
      v_checkout.id,
      v_checkout.amount_nzd,
      round(v_expected_cents / 100, 2)
    );
    update public.checkout_sessions
       set status = 'paid_unfulfilled', closed_at = coalesce(closed_at, now())
     where id = v_checkout.id and status = 'open';
    return query select 'paid_unfulfilled'::text, null::public.sales, v_reason;
    return;
  end if;

  -- 10. The sale itself with the executed pack, atomically.
  insert into public.sales (
    dsl_id, user_id, printed_name, email, stake, amount,
    stripe_session_id, stripe_identity_id, checkout_session_id,
    stripe_amount_total, stripe_currency,
    pds_markdown, sa_markdown, pds_hash, sa_hash,
    wholesale_monthly_per_percent, retail_monthly_per_percent, investor_split,
    listed_stake, min_stake, step, end_date,
    payment_model_at_sale, close_style, distribution_schedule,
    term_start, term_end, term_months, trainer_id, owner_id,
    contract_id, executed_pack_pdf, executed_pack_pdf_hash
  ) values (
    v_dsl.id, v_checkout.account_id, v_checkout.printed_name, v_checkout.email,
    v_checkout.stake, v_checkout.amount_nzd,
    p_stripe_session_id, p_stripe_identity_id, v_checkout.id,
    v_expected_cents / 100, lower(btrim(p_stripe_currency)),
    v_checkout.pds_markdown, v_checkout.sa_markdown, v_checkout.pds_hash, v_checkout.sa_hash,
    v_dsl.wholesale_monthly_per_percent, v_dsl.retail_monthly_per_percent, v_dsl.investor_split,
    v_dsl.listed_stake, v_dsl.min_stake, v_dsl.step, v_dsl.end_date,
    v_model, v_dsl.close_style, v_dsl.distribution_schedule,
    v_term_start, v_dsl.end_date, v_term_months, v_dsl.trainer_id, v_dsl.owner_id,
    v_checkout.contract_id, v_checkout.executed_pack_pdf, v_checkout.executed_pack_pdf_hash
  )
  returning * into v_sale;

  if v_sale.id is null then
    raise exception 'checkout % sale insert failed', v_checkout.id
      using errcode = '55006';
  end if;

  -- 11. The delivery and follow-up outbox rows: one per kind, created with
  --     the sale, never duplicated by a replay (unique(sale_id, kind)).
  insert into public.sale_followups (sale_id, kind, status, requested_at, attachment_sha256)
  values
    (v_sale.id, 'confirmation_email', 'pending', now(), null),
    (v_sale.id, 'investor_pack_delivery', 'pending', now(), v_checkout.executed_pack_pdf_hash),
    (v_sale.id, 'proof_of_address', 'requested-pending-manual', now(), null);

  -- 12. Claim the hold and complete the checkout.
  update public.checkout_sessions
     set status = 'completed', closed_at = now()
   where id = v_checkout.id
     and status = 'open';

  if not found then
    raise exception 'checkout % was claimed concurrently', v_checkout.id
      using errcode = '40001';
  end if;

  -- 13. The listing's terminal state follows its remaining stake.
  update public.dsls
     set status = case
                    when stake_remaining = 0 and status = 'available'
                      then 'fully_allocated'::public.status
                    else status
                  end
   where id = v_dsl.id;

  return query select 'sale_written'::text, v_sale, null::text;
end;
$$;

comment on function public.record_sale_atomically(uuid, text, integer, text, text) is
  'Writes the sale snapshot + executed pack in one transaction (H6 + Sprint 02 00035). service_role only.';
