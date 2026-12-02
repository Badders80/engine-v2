-- probe-00038.sql
-- expect: 4
-- Trainer profiles expose approved columns only, and only for published trainers.

\set ON_ERROR_STOP on

begin;

create temp table public_trainer_results (
  n serial,
  check_name text,
  passed boolean,
  detail text
) on commit drop;

insert into public_trainer_results (check_name, passed, detail)
select
  'trainer-only policy and helper exist',
  exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'parties'
      and policyname = 'parties_read_public_trainer'
  )
  and exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'is_public_trainer'
  ),
  'parties_read_public_trainer + public.is_public_trainer(uuid)';

insert into public_trainer_results (check_name, passed, detail)
select
  'anon receives safe columns only',
  has_column_privilege('anon', 'public.parties', 'display_name', 'SELECT')
  and has_column_privilege('anon', 'public.parties', 'company', 'SELECT')
  and has_column_privilege('anon', 'public.parties', 'location', 'SELECT')
  and has_column_privilege('anon', 'public.parties', 'bio', 'SELECT')
  and has_column_privilege('anon', 'public.parties', 'achievements', 'SELECT')
  and has_column_privilege('anon', 'public.parties', 'links', 'SELECT')
  and not has_column_privilege('anon', 'public.parties', 'contact', 'SELECT')
  and not has_column_privilege('anon', 'public.parties', 'other', 'SELECT'),
  'safe columns granted; contact and other refused';

set local role anon;

select count(*) = 1 as anon_visible
from public.parties p
join public.dsls d on d.trainer_id = p.id
where d.published = true
  and p.display_name = 'Stephen Gray Racing'
\gset

reset role;

insert into public_trainer_results (check_name, passed, detail)
values (
  'anon can read the published trainer profile',
  :'anon_visible'::boolean,
  'Stephen Gray Racing visible through a published DSL'
);

insert into public_trainer_results (check_name, passed, detail)
select
  'helper refuses non-public parties',
  not exists (
    select 1
    from public.parties p
    where not exists (
      select 1 from public.dsls d
      where d.trainer_id = p.id and d.published = true
    )
    and public.is_public_trainer(p.id)
  ),
  'every exposed party has a published trainer DSL';

select n, check_name, passed, detail
from public_trainer_results
order by n;

rollback;
