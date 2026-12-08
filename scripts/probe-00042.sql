-- probe-00042.sql
-- expect: 3
-- Acceptance probes for 00042_profile_only_coming_soon.sql. Local stack only.
-- One transaction, rolled back.

\set ON_ERROR_STOP on

begin;

create temp table probe_results (
  n serial,
  check_name text,
  passed boolean,
  detail text
) on commit drop;

insert into public.horses
  (id, slug, legal_name, foaling_date, sex, colour, sire_name, dam_name,
   registered, about_horse, racing_outlook_and_pedigree, race_expectation,
   image_count)
values
  ('e3333333-3333-4333-8333-333333333333', 'probe-profile-coming-soon',
   'Probe Profile Coming Soon (NZ)', '2021-10-02', 'Filly', 'Bay',
   'Super Seth', 'Warrior Queen', true, 'Synthetic about.',
   'Synthetic pedigree.', 'Synthetic expectation.', 0);

select status, published
  from public.publish_horse_profile_coming_soon(
    'e3333333-3333-4333-8333-333333333333',
    'owner'
  );

insert into probe_results (check_name, passed, detail)
select 'a complete profile publishes without a DSL',
       p.status = 'coming_soon' and p.published
         and not exists (
           select 1 from public.dsls d
            where d.horse_id = 'e3333333-3333-4333-8333-333333333333'
         ),
       p.status || ' | published=' || p.published::text
  from public.horse_profile_publications p
 where p.horse_id = 'e3333333-3333-4333-8333-333333333333';

select status, published
  from public.publish_horse_profile_coming_soon(
    'e3333333-3333-4333-8333-333333333333',
    'owner'
  );

insert into probe_results (check_name, passed, detail)
select 'republishing the same profile is idempotent',
       p.status = 'coming_soon' and p.published,
       p.status || ' | published=' || p.published::text
  from public.horse_profile_publications p
 where p.horse_id = 'e3333333-3333-4333-8333-333333333333';

insert into public.dsls (horse_id, status, published)
values ('e3333333-3333-4333-8333-333333333333', 'coming_soon', false);

do $$
begin
  begin
    perform public.publish_horse_profile_coming_soon(
      'e3333333-3333-4333-8333-333333333333',
      'owner'
    );
    insert into probe_results (check_name, passed, detail)
    values ('a horse with a DSL cannot use profile-only publishing', false, 'the publish succeeded');
  exception when others then
    insert into probe_results (check_name, passed, detail)
    values (
      'a horse with a DSL cannot use profile-only publishing',
      sqlerrm like '%already has a DSL%',
      sqlerrm
    );
  end;
end $$;

select n, check_name, case when passed then 'PASS' else 'FAIL' end as result, detail
  from probe_results order by n;

do $$
declare
  v_count integer;
begin
  select count(*) into v_count from probe_results;
  if v_count <> 3 then
    raise exception 'probe-00042 expected 3 rows, got %', v_count;
  end if;
  if exists (select 1 from probe_results where not passed) then
    raise exception 'probe-00042 failures: %',
      (select string_agg(check_name, '; ' order by n) from probe_results where not passed);
  end if;
end $$;

rollback;
