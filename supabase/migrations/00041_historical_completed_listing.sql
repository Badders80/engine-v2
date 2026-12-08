-- 00041_historical_completed_listing.sql
-- Owner ruling 2026-12-08: a registered horse that raced and retired before the
-- DSL catalogue existed may be published as a completed historical record.
-- This exception creates no offer, no commercial terms and no buy path.

alter table public.dsls
  add column historical_note text;

comment on column public.dsls.historical_note is
  'Non-empty only for a horse imported as a completed historical public record before it had a DSL.';

create or replace function public.assert_dsl_status_transition()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  horse_registered boolean;
begin
  if tg_op = 'INSERT' then
    if new.status = 'completed' then
      if new.published is distinct from true
         or new.closed_at is null
         or new.closed_reason is null
         or btrim(new.closed_reason) = ''
         or new.closed_by is null
         or btrim(new.closed_by) = ''
         or new.historical_note is null
         or btrim(new.historical_note) = '' then
        raise exception
          'dsl % cannot start at completed without a published historical note and closure record',
          new.id
          using errcode = '23514';
      end if;
    elsif new.status not in ('coming_soon', 'available') then
      raise exception 'dsl % cannot start at %: the initial status is coming_soon or available',
        new.id, new.status
        using errcode = '23514';
    end if;
  elsif new.status <> old.status then
    if not (
      (old.status = 'coming_soon'    and new.status = 'available')
      or (old.status = 'available'   and new.status = 'fully_allocated')
      or (old.status = 'available'   and new.status = 'coming_soon')
      or (old.status = 'fully_allocated' and new.status = 'completed')
      or (old.status = 'available'   and new.status = 'completed')
    ) then
      raise exception 'dsl % cannot move from % to %', new.id, old.status, new.status
        using errcode = '23514';
    end if;
  end if;

  select h.registered into horse_registered
    from public.horses h
   where h.id = new.horse_id;

  if horse_registered is distinct from true and new.status <> 'coming_soon' then
    raise exception 'dsl % cannot sit at %: horse % is not registered', new.id, new.status, new.horse_id
      using errcode = '23514';
  end if;

  return new;
end;
$$;

create or replace function public.create_historical_completed_listing(
  p_horse_id uuid,
  p_note text,
  p_closed_by text
) returns public.dsls
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_horse public.horses;
  v_dsl public.dsls;
begin
  if p_note is null or btrim(p_note) = '' then
    raise exception 'historical listing note is required' using errcode = '23514';
  end if;
  if p_closed_by is null or btrim(p_closed_by) = '' then
    raise exception 'historical listing operator is required' using errcode = '23514';
  end if;

  select h.* into v_horse
    from public.horses h
   where h.id = p_horse_id
     for update;

  if v_horse.id is null then
    raise exception 'horse % does not exist', p_horse_id using errcode = '23503';
  end if;
  if v_horse.registered is distinct from true then
    raise exception 'horse % must be registered for a historical completed listing', p_horse_id
      using errcode = '23514';
  end if;
  if exists (select 1 from public.dsls d where d.horse_id = p_horse_id) then
    raise exception 'horse % already has a DSL', p_horse_id using errcode = '23505';
  end if;

  insert into public.dsls (
    horse_id,
    status,
    published,
    closed_at,
    closed_reason,
    closed_by,
    historical_note
  )
  values (
    p_horse_id,
    'completed',
    true,
    now(),
    btrim(p_note),
    btrim(p_closed_by),
    btrim(p_note)
  )
  returning * into v_dsl;

  return v_dsl;
end;
$$;

revoke all on function public.create_historical_completed_listing(uuid, text, text)
  from public, anon, authenticated;
grant execute on function public.create_historical_completed_listing(uuid, text, text)
  to service_role;
