-- 00034_legal_name_confirmation.sql
-- Sprint 01 Slice A (LAUNCH-DOD work plan C step 9, slice 1/5).
--
-- A Google profile name is never confirmation: only the investor's explicit
-- legal-name confirmation action or a signed-up email account (whose signup
-- payload carries `full_name` explicitly) marks this column. Until it is set,
-- the journey guard refuses the Verify and Sign stage, so no document can be
-- compiled for an unconfirmed name.

alter table public.accounts
  add column if not exists legal_name_confirmed_at timestamptz;

-- Signed-in investor confirms or repairs their own full legal name. The
-- function is SECURITY DEFINER so the account row write does not depend on a
-- blanket table UPDATE grant; auth.uid() still scopes the row to its owner.
create or replace function public.confirm_account_legal_name(p_full_name text)
returns public.accounts
language plpgsql
security definer
set search_path = ''
as $$
declare
  confirmed public.accounts;
begin
  if p_full_name is null or btrim(p_full_name) = '' then
    raise exception 'full_name is required'
      using errcode = '23502';
  end if;

  update public.accounts
     set full_name = btrim(p_full_name),
         legal_name_confirmed_at = now()
   where id = auth.uid()
   returning * into confirmed;

  if not found then
    raise exception 'no account for the signed-in user'
      using errcode = 'P0002';
  end if;

  return confirmed;
end;
$$;

revoke all on function public.confirm_account_legal_name(text) from anon, authenticated, public;
grant execute on function public.confirm_account_legal_name(text) to authenticated;

-- Redefines the 00012 signup trigger's behaviour: an email signup whose
-- metadata carries `full_name` is confirmed at creation; an OAuth user (whose
-- metadata only has a display `name`) stays unconfirmed until they explicitly
-- confirm.
create or replace function public.handle_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  resolved_name text;
  explicit_full_name text;
begin
  explicit_full_name := nullif(new.raw_user_meta_data->>'full_name', '');
  resolved_name := coalesce(
    explicit_full_name,
    nullif(new.raw_user_meta_data->>'name', '')
  );

  if resolved_name is null then
    raise exception 'signup requires full_name in user metadata'
      using errcode = '23502';
  end if;

  if new.email is null or btrim(new.email) = '' then
    raise exception 'signup requires email on auth.users'
      using errcode = '23502';
  end if;

  insert into public.accounts (id, full_name, email, legal_name_confirmed_at, kyc_status)
  values (
    new.id,
    resolved_name,
    btrim(new.email),
    case when explicit_full_name is not null then now() else null end,
    'unverified'::public.kyc_status
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        email = excluded.email;

  return new;
end;
$$;
