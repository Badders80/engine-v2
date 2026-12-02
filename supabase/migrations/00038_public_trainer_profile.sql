-- 00038_public_trainer_profile.sql
-- Public trainer profiles are trainer-only, published-DSL-only and column-limited.
-- The website embeds this relation from dsls; contact and other are never granted.

create or replace function public.is_public_trainer(p_party_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.dsls d
    where d.trainer_id = p_party_id
      and d.published = true
  );
$$;

revoke all on function public.is_public_trainer(uuid) from public;
grant execute on function public.is_public_trainer(uuid) to anon, authenticated;

create policy parties_read_public_trainer
  on public.parties
  for select
  to anon, authenticated
  using (public.is_public_trainer(id));

grant select (id, display_name, company, location, website, bio, achievements, x_url, facebook_url, instagram_url, links)
  on public.parties
  to anon, authenticated;
