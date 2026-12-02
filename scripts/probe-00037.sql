-- probe-00037.sql
-- expect: 3
-- One atomic name confirmation, with a verified-name mismatch refused.

\set ON_ERROR_STOP on

begin;

create temp table verified_name_results (
  n serial,
  check_name text,
  passed boolean,
  detail text
) on commit drop;

insert into verified_name_results (check_name, passed, detail)
select
  'verified-name column and confirmation RPC are present',
  exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'accounts' and column_name = 'kyc_verified_name'
  )
  and exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'confirm_account_name'
  ),
  'accounts.kyc_verified_name + public.confirm_account_name(text, text)';

insert into auth.users (id, email, raw_user_meta_data)
values (
  'f1000000-0000-4000-8000-000000000001',
  'verified-name-match@example.co.nz',
  '{}'::jsonb
);

select set_config('request.jwt.claim.sub', 'f1000000-0000-4000-8000-000000000001', true);
set local role authenticated;
select public.confirm_account_name('Aroha', 'Williams');
reset role;

insert into verified_name_results (check_name, passed, detail)
select
  'confirmation composes and confirms the full name',
  first_name = 'Aroha'
    and last_name = 'Williams'
    and full_name = 'Aroha Williams'
    and legal_name_confirmed_at is not null,
  concat('first=', first_name, ', last=', last_name, ', full=', full_name,
         ', confirmed=', legal_name_confirmed_at is not null)
from public.accounts
where id = 'f1000000-0000-4000-8000-000000000001';

insert into auth.users (id, email, raw_user_meta_data)
values (
  'f1000000-0000-4000-8000-000000000002',
  'verified-name-mismatch@example.co.nz',
  '{}'::jsonb
);

update public.accounts
set kyc_verified_name = 'Aroha Wilson', kyc_status = 'verified'
where id = 'f1000000-0000-4000-8000-000000000002';

select set_config('request.jwt.claim.sub', 'f1000000-0000-4000-8000-000000000002', true);
set local role authenticated;
do $$
begin
  perform public.confirm_account_name('Aroha', 'Williams');
  raise exception 'verified-name mismatch was incorrectly accepted';
exception
  when others then
    if sqlerrm not like '%identity verification name differs%' then
      raise;
    end if;
end;
$$;
reset role;

insert into verified_name_results (check_name, passed, detail)
select
  'verified-name mismatch is refused and stays unconfirmed',
  legal_name_confirmed_at is null and full_name is null,
  concat('full=', coalesce(full_name, 'null'), ', confirmed=', legal_name_confirmed_at is not null)
from public.accounts
where id = 'f1000000-0000-4000-8000-000000000002';

select n, check_name, passed, detail
from verified_name_results
order by n;

rollback;
