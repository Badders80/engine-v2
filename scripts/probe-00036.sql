-- probe-00036.sql
-- expect: 5
-- Signup accepts empty names, preserves any existing display name, and never
-- treats email or Google display text as a legal contract name.

\set ON_ERROR_STOP on

begin;

create temp table name_model_results (
  n serial,
  check_name text,
  passed boolean,
  detail text
) on commit drop;

insert into name_model_results (check_name, passed, detail)
select
  'name columns and nullable full_name are present',
  count(*) = 3
    and bool_and(
      case column_name
        when 'first_name' then is_nullable = 'NO' and column_default like '%::text'
        when 'last_name' then is_nullable = 'NO' and column_default like '%::text'
        when 'full_name' then is_nullable = 'YES'
        else false
      end
    ),
  string_agg(column_name || ':' || is_nullable || ':' || coalesce(column_default, 'null'), ', ' order by column_name)
from information_schema.columns
where table_schema = 'public'
  and table_name = 'accounts'
  and column_name in ('first_name', 'last_name', 'full_name');

insert into auth.users (id, email, raw_user_meta_data)
values (
  'f0000000-0000-4000-8000-000000000001',
  'name-empty@example.co.nz',
  '{}'::jsonb
);

insert into name_model_results (check_name, passed, detail)
select
  'no-name signup creates an empty unconfirmed account',
  first_name = ''
    and last_name = ''
    and full_name is null
    and legal_name_confirmed_at is null,
  concat('first=', quote_literal(first_name), ', last=', quote_literal(last_name),
         ', full=', coalesce(quote_literal(full_name), 'null'),
         ', confirmed=', legal_name_confirmed_at is not null)
from public.accounts
where id = 'f0000000-0000-4000-8000-000000000001';

insert into auth.users (id, email, raw_user_meta_data)
values (
  'f0000000-0000-4000-8000-000000000002',
  'name-display@example.co.nz',
  '{"name":"Display Name"}'::jsonb
);

insert into name_model_results (check_name, passed, detail)
select
  'Google display name is not used as a legal name',
  first_name = ''
    and last_name = ''
    and full_name is null
    and legal_name_confirmed_at is null,
  concat('first=', quote_literal(first_name), ', last=', quote_literal(last_name),
         ', full=', coalesce(quote_literal(full_name), 'null'))
from public.accounts
where id = 'f0000000-0000-4000-8000-000000000002';

insert into auth.users (id, email, raw_user_meta_data)
values (
  'f0000000-0000-4000-8000-000000000003',
  'name-google@example.co.nz',
  '{"given_name":"Aroha","family_name":"Williams"}'::jsonb
);

insert into name_model_results (check_name, passed, detail)
select
  'Google given/family names compose full_name without confirming it',
  first_name = 'Aroha'
    and last_name = 'Williams'
    and full_name = 'Aroha Williams'
    and legal_name_confirmed_at is null,
  concat('first=', quote_literal(first_name), ', last=', quote_literal(last_name),
         ', full=', quote_literal(full_name),
         ', confirmed=', legal_name_confirmed_at is not null)
from public.accounts
where id = 'f0000000-0000-4000-8000-000000000003';

insert into auth.users (id, email, raw_user_meta_data)
values (
  'f0000000-0000-4000-8000-000000000004',
  'name-legacy@example.co.nz',
  '{"full_name":"Legacy Person"}'::jsonb
);

insert into name_model_results (check_name, passed, detail)
select
  'explicit legacy full_name is preserved and unconfirmed',
  first_name = ''
    and last_name = ''
    and full_name = 'Legacy Person'
    and legal_name_confirmed_at is null,
  concat('first=', quote_literal(first_name), ', last=', quote_literal(last_name),
         ', full=', quote_literal(full_name),
         ', confirmed=', legal_name_confirmed_at is not null)
from public.accounts
where id = 'f0000000-0000-4000-8000-000000000004';

select n, check_name, passed, detail
from name_model_results
order by n;

rollback;
