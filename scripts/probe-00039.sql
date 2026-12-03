-- probe-00039.sql
-- expect: 5
-- Public table privileges are read-only and column-limited after legacy-ACL cleanup.

\set ON_ERROR_STOP on

begin;

create temp table public_privilege_results (
  n serial,
  check_name text,
  passed boolean,
  detail text
) on commit drop;

insert into public_privilege_results (check_name, passed, detail)
values (
  'anon can read published catalog tables',
  has_table_privilege('anon', 'public.dsls', 'SELECT')
  and has_table_privilege('anon', 'public.horses', 'SELECT')
  and not has_table_privilege('anon', 'public.dsls', 'INSERT')
  and not has_table_privilege('anon', 'public.horses', 'UPDATE'),
  'dsls/horses SELECT only'
);

insert into public_privilege_results (check_name, passed, detail)
values (
  'anon cannot read private account tables',
  not has_table_privilege('anon', 'public.accounts', 'SELECT')
  and not has_table_privilege('anon', 'public.sales', 'SELECT')
  and not has_table_privilege('anon', 'public.sale_followups', 'SELECT')
  and not has_table_privilege('anon', 'public.checkout_sessions', 'SELECT'),
  'accounts/sales/followups/checkouts not granted to anon'
);

insert into public_privilege_results (check_name, passed, detail)
values (
  'authenticated can read own account surfaces',
  has_table_privilege('authenticated', 'public.accounts', 'SELECT')
  and has_table_privilege('authenticated', 'public.sales', 'SELECT')
  and has_table_privilege('authenticated', 'public.sale_followups', 'SELECT')
  and not has_table_privilege('authenticated', 'public.checkout_sessions', 'SELECT'),
  'read-own tables granted; checkout sessions stay service-only'
);

insert into public_privilege_results (check_name, passed, detail)
values (
  'no public write privileges remain',
  not has_table_privilege('anon', 'public.parties', 'INSERT')
  and not has_table_privilege('anon', 'public.parties', 'UPDATE')
  and not has_table_privilege('authenticated', 'public.parties', 'INSERT')
  and not has_table_privilege('authenticated', 'public.parties', 'UPDATE')
  and not has_table_privilege('anon', 'public.sales', 'INSERT')
  and not has_table_privilege('authenticated', 'public.sales', 'INSERT'),
  'client roles have no direct table writes'
);

insert into public_privilege_results (check_name, passed, detail)
values (
  'trainer contact fields remain private',
  not has_column_privilege('anon', 'public.parties', 'contact', 'SELECT')
  and not has_column_privilege('anon', 'public.parties', 'other', 'SELECT')
  and not has_column_privilege('authenticated', 'public.parties', 'contact', 'SELECT')
  and not has_column_privilege('authenticated', 'public.parties', 'other', 'SELECT'),
  'contacts and other are absent from column grants'
);

select n, check_name, passed, detail
from public_privilege_results
order by n;

rollback;
