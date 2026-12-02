-- 00036_account_names.sql
-- Sprint 06 Slice A: capture first/last names without making either field a
-- document authority. full_name remains nullable until the documents step and,
-- once confirmed, remains the PDS/SA and signature authority.

alter table public.accounts
  add column if not exists first_name text not null default '',
  add column if not exists last_name text not null default '',
  alter column full_name drop not null;

-- Backfill only a legacy full_name made of exactly two whitespace-separated
-- tokens. Every other row keeps its original full_name and empty name fields.
with legacy_names as (
  select
    id,
    regexp_split_to_array(btrim(full_name), '\s+') as name_parts
  from public.accounts
  where full_name is not null
    and btrim(full_name) <> ''
)
update public.accounts as account
   set first_name = legacy_names.name_parts[1],
       last_name = legacy_names.name_parts[2]
  from legacy_names
 where account.id = legacy_names.id
   and cardinality(legacy_names.name_parts) = 2;

-- Signup may create an account without any name. Explicit first/last metadata
-- wins, then Google's given/family claims. The display-only `name` claim and the
-- email address never become legal-name fields. Confirmation remains a later
-- documents-step action, so legal_name_confirmed_at is always null here.
create or replace function public.handle_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  resolved_first_name text;
  resolved_last_name text;
  explicit_full_name text;
  composed_full_name text;
begin
  resolved_first_name := nullif(btrim(coalesce(
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'given_name'
  )), '');
  resolved_last_name := nullif(btrim(coalesce(
    new.raw_user_meta_data->>'last_name',
    new.raw_user_meta_data->>'family_name'
  )), '');
  explicit_full_name := nullif(btrim(new.raw_user_meta_data->>'full_name'), '');

  if explicit_full_name is not null then
    composed_full_name := explicit_full_name;
  elsif resolved_first_name is not null and resolved_last_name is not null then
    composed_full_name := resolved_first_name || ' ' || resolved_last_name;
  end if;

  if new.email is null or btrim(new.email) = '' then
    raise exception 'signup requires email on auth.users'
      using errcode = '23502';
  end if;

  insert into public.accounts as account
    (id, first_name, last_name, full_name, email, legal_name_confirmed_at, kyc_status)
  values (
    new.id,
    coalesce(resolved_first_name, ''),
    coalesce(resolved_last_name, ''),
    composed_full_name,
    btrim(new.email),
    null,
    'unverified'::public.kyc_status
  )
  on conflict (id) do update
    set first_name = excluded.first_name,
        last_name = excluded.last_name,
        full_name = coalesce(excluded.full_name, account.full_name),
        email = excluded.email;

  return new;
end;
$$;
