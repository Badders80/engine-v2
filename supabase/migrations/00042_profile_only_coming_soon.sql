-- 00042_profile_only_coming_soon.sql
-- Owner ruling 2026-12-08: a registered horse with a complete public profile but
-- no DSL may be published as Coming Soon. This is a profile publication, not an
-- offer: it creates no commercial terms, no buy path and no DSL row.

create table public.horse_profile_publications (
  horse_id uuid primary key references public.horses (id),
  status public.status not null default 'coming_soon'
    check (status = 'coming_soon'),
  published boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

comment on table public.horse_profile_publications is
  'Published profile-only Coming Soon records for registered horses that have no DSL.';

alter table public.horse_profile_publications enable row level security;

create policy horse_profile_publications_read_published
  on public.horse_profile_publications
  for select
  using (published = true);

grant select on public.horse_profile_publications to anon, authenticated;
grant select, insert, update, delete on public.horse_profile_publications to service_role;

create or replace function public.publish_horse_profile_coming_soon(
  p_horse_id uuid,
  p_published_by text
) returns public.horse_profile_publications
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_horse public.horses;
  v_publication public.horse_profile_publications;
begin
  if p_published_by is null or btrim(p_published_by) = '' then
    raise exception 'profile publisher is required' using errcode = '23514';
  end if;

  select h.* into v_horse
    from public.horses h
   where h.id = p_horse_id
     for update;

  if v_horse.id is null then
    raise exception 'horse % does not exist', p_horse_id using errcode = '23503';
  end if;
  if v_horse.registered is distinct from true then
    raise exception 'horse % must be registered for a profile-only coming-soon listing', p_horse_id
      using errcode = '23514';
  end if;
  if v_horse.about_horse is null or btrim(v_horse.about_horse) = ''
     or v_horse.racing_outlook_and_pedigree is null or btrim(v_horse.racing_outlook_and_pedigree) = ''
     or v_horse.race_expectation is null or btrim(v_horse.race_expectation) = '' then
    raise exception 'horse % needs all three profile narrative sections before publishing', p_horse_id
      using errcode = '23514';
  end if;
  if exists (select 1 from public.dsls d where d.horse_id = p_horse_id) then
    raise exception 'horse % already has a DSL; profile-only Coming Soon is for horses without one', p_horse_id
      using errcode = '23505';
  end if;

  insert into public.horse_profile_publications (
    horse_id,
    status,
    published,
    published_at
  )
  values (
    p_horse_id,
    'coming_soon',
    true,
    now()
  )
  on conflict (horse_id) do update
    set status = 'coming_soon',
        published = true,
        published_at = now()
  returning * into v_publication;

  return v_publication;
end;
$$;

comment on function public.publish_horse_profile_coming_soon(uuid, text) is
  'Publishes a profile-only Coming Soon horse with no DSL. service_role only.';

revoke all on function public.publish_horse_profile_coming_soon(uuid, text)
  from public, anon, authenticated;
grant execute on function public.publish_horse_profile_coming_soon(uuid, text)
  to service_role;
