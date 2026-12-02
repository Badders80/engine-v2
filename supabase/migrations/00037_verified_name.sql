-- 00037_verified_name.sql
-- Sprint 06 Slice C: one atomic documents-step name confirmation and a place to
-- retain Stripe Identity's verified name for the mismatch loop.

alter table public.accounts
  add column if not exists kyc_verified_name text;

create or replace function public.confirm_account_name(
  p_first_name text,
  p_last_name text
)
returns public.accounts
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_first_name text := btrim(coalesce(p_first_name, ''));
  v_last_name text := btrim(coalesce(p_last_name, ''));
  v_full_name text;
  v_verified_name text;
  confirmed public.accounts;
begin
  if v_first_name = '' then
    raise exception 'first_name is required' using errcode = '23502';
  end if;
  if v_last_name = '' then
    raise exception 'last_name is required' using errcode = '23502';
  end if;

  v_full_name := v_first_name || ' ' || v_last_name;

  select account.kyc_verified_name
    into v_verified_name
    from public.accounts as account
   where account.id = auth.uid();

  if not found then
    raise exception 'no account for the signed-in user' using errcode = 'P0002';
  end if;

  if v_verified_name is not null
     and not (lower(btrim(v_full_name)) = lower(btrim(v_verified_name))) then
    raise exception 'identity verification name differs from the confirmed account name'
      using errcode = '22000';
  end if;

  update public.accounts
     set first_name = v_first_name,
         last_name = v_last_name,
         full_name = v_full_name,
         legal_name_confirmed_at = now()
   where id = auth.uid()
   returning * into confirmed;

  return confirmed;
end;
$$;

revoke all on function public.confirm_account_name(text, text) from anon, authenticated, public;
grant execute on function public.confirm_account_name(text, text) to authenticated;
