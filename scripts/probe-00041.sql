-- probe-00041.sql
-- expect: 3
-- Acceptance probes for 00041_historical_completed_listing.sql. Local stack only.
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
  ('c3333333-3333-4333-8333-333333333333', 'probe-historical-completed',
   'Probe Historical Completed (NZ)', '2018-10-02', 'Gelding', 'Bay',
   'Super Seth', 'Warrior Queen', true, 'Synthetic about.',
   'Synthetic pedigree.', 'Synthetic expectation.', 0);

select status, published, historical_note
  from public.create_historical_completed_listing(
    'c3333333-3333-4333-8333-333333333333',
    'Retired before the DSL catalogue existed; imported as a completed public record.',
    'owner'
  );

insert into probe_results (check_name, passed, detail)
select 'the historical exception publishes a completed record without terms',
       status = 'completed'
         and published
         and end_date is null
         and listed_stake is null
         and historical_note is not null
         and closed_at is not null,
       status || ' | published=' || published::text
  from public.dsls
 where horse_id = 'c3333333-3333-4333-8333-333333333333';

do $$
begin
  begin
    perform public.create_historical_completed_listing(
      'c3333333-3333-4333-8333-333333333333',
      'Retired before the DSL catalogue existed; imported as a completed public record.',
      'owner'
    );
    insert into probe_results (check_name, passed, detail)
    values ('a second historical import is refused', false, 'the second import succeeded');
  exception when others then
    insert into probe_results (check_name, passed, detail)
    values ('a second historical import is refused', sqlerrm like '%already has a DSL%', sqlerrm);
  end;
end $$;

do $$
begin
  begin
    insert into public.dsls (horse_id, status, published)
    values ('c3333333-3333-4333-8333-333333333333', 'completed', true);
    insert into probe_results (check_name, passed, detail)
    values ('a completed row without historical provenance is refused', false, 'the insert succeeded');
  exception when others then
    insert into probe_results (check_name, passed, detail)
    values (
      'a completed row without historical provenance is refused',
      sqlerrm like '%without a published historical note%',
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
    raise exception 'probe-00041 expected 3 rows, got %', v_count;
  end if;
  if exists (select 1 from probe_results where not passed) then
    raise exception 'probe-00041 failures: %',
      (select string_agg(check_name, '; ' order by n) from probe_results where not passed);
  end if;
end $$;

rollback;
