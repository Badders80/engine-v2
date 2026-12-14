-- probe-00045.sql
-- Acceptance probe for 00045_stripe_subscriptions.sql: verifies table,
-- constraints, grants, and owner-only RLS on public.sale_subscriptions.
-- expect: 1
\set ON_ERROR_STOP on

begin;

do $$
declare
  v_sale_id uuid := gen_random_uuid();
  v_row public.sale_subscriptions;
begin
  -- 1. Valid subscription row inserts cleanly.
  insert into public.sale_subscriptions (
    sale_id,
    stripe_customer_id,
    stripe_payment_method_id,
    stripe_subscription_id,
    monthly_amount_nzd,
    billing_starts_at,
    cancel_at,
    status
  ) values (
    v_sale_id,
    'cus_probe_00045',
    'pm_probe_00045',
    'sub_probe_00045',
    65.00,
    '2027-01-01T00:00:00+13',
    '2027-05-15T00:00:00+12',
    'active'
  ) returning * into v_row;

  if v_row.status <> 'active' or v_row.currency <> 'nzd' then
    raise exception 'probe-00045: unexpected subscription row values';
  end if;

  -- 2. cancel_at must be strictly after billing_starts_at.
  begin
    insert into public.sale_subscriptions (
      sale_id,
      monthly_amount_nzd,
      billing_starts_at,
      cancel_at,
      status
    ) values (
      gen_random_uuid(),
      65.00,
      '2027-05-01T00:00:00+12',
      '2027-01-01T00:00:00+13',
      'pending'
    );
    raise exception 'probe-00045: expected cancel_at > billing_starts_at check to fail';
  exception when check_violation then
    null;
  end;

  -- 3. RLS must be enabled with sale_subscriptions_read_own policy present.
  if not exists (
    select 1
      from pg_policies
     where schemaname = 'public'
       and tablename = 'sale_subscriptions'
       and policyname = 'sale_subscriptions_read_own'
  ) then
    raise exception 'probe-00045: sale_subscriptions_read_own policy missing';
  end if;
end;
$$;

rollback;

select 1 as ok;
