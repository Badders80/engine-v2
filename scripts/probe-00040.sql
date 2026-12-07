-- probe-00040.sql
-- expect: 2
-- Fractional-stake whole-dollar rounding in record_sale_atomically (00040).
-- Local stack only. Runs inside one transaction and rolls back.

\set ON_ERROR_STOP on

begin;

create or replace function public.probe_00040_fill_executed_pack()
returns trigger
language plpgsql
as $$
declare
  v_bytes bytea;
  v_year text := to_char(now(), 'YYYY');
  v_seq integer;
begin
  if new.contract_id is null or new.executed_pack_pdf is null or new.executed_pack_pdf_hash is null then
    select coalesce(max((split_part(c.contract_id, '-', 4))::int), 900018) + 1
      into v_seq
      from public.checkout_sessions c
     where c.contract_id like 'ES-DSL-' || v_year || '-%';
    new.contract_id := 'ES-DSL-' || v_year || '-' || lpad(v_seq::text, 6, '0');
    v_bytes := convert_to('executed investor pack pdf bytes for ' || new.contract_id, 'UTF8');
    new.executed_pack_pdf := v_bytes;
    new.executed_pack_pdf_hash := encode(extensions.digest(v_bytes, 'sha256'), 'hex');
  end if;
  return new;
end;
$$;

create trigger probe_00040_fill_executed_pack
  before insert on public.checkout_sessions
  for each row
  execute function public.probe_00040_fill_executed_pack();

create temp table probe_00040_results (
  n serial,
  check_name text,
  passed boolean,
  detail text
) on commit drop;

insert into public.parties (id, display_name, bio) values
  ('a1111111-1111-4111-8111-111111111111', 'Probe 40 Trainer', 'Trainer bio.'),
  ('a2222222-2222-4222-8222-222222222222', 'Probe 40 Owner', 'Owner profile.');

insert into public.party_roles (party_id, role) values
  ('a1111111-1111-4111-8111-111111111111', 'trainer'),
  ('a2222222-2222-4222-8222-222222222222', 'owner');

insert into public.horses
  (id, slug, legal_name, foaling_date, sex, colour, sire_name, dam_name,
   registered, about_horse, racing_outlook_and_pedigree, race_expectation,
   image_count)
values
  ('a3333333-3333-4333-8333-333333333333', 'probe-40-horse', 'Probe 40 Horse',
   '2023-08-17', 'Filly', 'Bay', 'Turn Me Loose', 'Yearn', true,
   'About probe 40 horse.', 'Pedigree for probe 40.', 'Expectation for probe 40.', 0);

insert into auth.users (id, email, raw_user_meta_data) values
  ('a4444444-4444-4444-8444-444444444444', 'probe40@example.co.nz',
   '{"full_name": "Probe 40 Buyer"}'::jsonb);

update public.accounts set kyc_status = 'verified'
 where id = 'a4444444-4444-4444-8444-444444444444';

-- wholesale 60 -> retail ceil(60 * 1.08) = 65; 0.1% * 65 * 5 = 32.50 -> ceil = 33
insert into public.dsls
  (id, horse_id, trainer_id, owner_id, end_date, term_start, payment_model,
   close_style, status, published, wholesale_monthly_per_percent, investor_split,
   listed_stake, min_stake, step, stake_remaining, distribution_schedule,
   narrative_signoff, narrative_approved_at, narrative_approved_hash)
values
  ('a5555555-5555-4555-8555-555555555551', 'a3333333-3333-4333-8333-333333333333',
   'a1111111-1111-4111-8111-111111111111', 'a2222222-2222-4222-8222-222222222222',
   '2027-06-30', null, 'subscription_float', 'three_x_remaining', 'available', true,
   60, 75, 5, 0.1, 0.1, 5, 'Monthly on the 1st.',
   '{"horse.about_horse": true, "horse.racing_outlook_and_pedigree": true,
     "horse.race_expectation": true, "trainer.bio": true}'::jsonb,
   now(), 'synthetic-approval-hash');

select (public.reserve_checkout_stake(
  'a5555555-5555-4555-8555-555555555551',
  'a4444444-4444-4444-8444-444444444444',
  'Probe 40 Buyer', 'probe40@example.co.nz', 'Probe 40 Horse',
  0.1, 33, '2026-12-01',
  'pds markdown', 'sa markdown', 'pds-hash', 'sa-hash', 600
)).id as p40_ok_id \gset

create temp table p40_ok_result as
select * from public.record_sale_atomically(
  :'p40_ok_id'::uuid, 'cs_probe40_ok', 3300, 'nzd', 'vs_probe40'
);

insert into probe_00040_results (check_name, passed, detail)
select
  '00040 accepts 3300 cents for 0.1% at $65 float ($6.50 x 5 = $32.50 -> $33)',
  exists (
    select 1 from p40_ok_result
    where outcome = 'sale_written'
      and (sale).amount = 33
      and (sale).stripe_amount_total = 33
      and (sale).stake = 0.1
  ),
  (select outcome || ' amount=' || coalesce((sale).amount::text, 'null') from p40_ok_result);

select (public.reserve_checkout_stake(
  'a5555555-5555-4555-8555-555555555551',
  'a4444444-4444-4444-8444-444444444444',
  'Probe 40 Buyer', 'probe40@example.co.nz', 'Probe 40 Horse',
  0.1, 32.50, '2026-12-01',
  'pds markdown', 'sa markdown', 'pds-hash', 'sa-hash', 600
)).id as p40_bad_id \gset

create temp table p40_bad_result as
select * from public.record_sale_atomically(
  :'p40_bad_id'::uuid, 'cs_probe40_bad', 3250, 'nzd', 'vs_probe40'
);

insert into probe_00040_results (check_name, passed, detail)
select
  '00040 refuses unrounded 3250 cents ($32.50) as paid_unfulfilled',
  exists (
    select 1 from p40_bad_result
    where outcome = 'paid_unfulfilled'
      and sale is null
      and reason like '%binds $32.50 but the executed terms price $33%'
  ),
  (select outcome || ': ' || coalesce(reason, '') from p40_bad_result);

select n, check_name, passed, detail
from probe_00040_results
order by n;

rollback;
