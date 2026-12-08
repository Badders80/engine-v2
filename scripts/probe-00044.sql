-- probe-00044.sql
-- Acceptance probe for 00044_kyc_identity_name.sql. Local stack only.
-- expect: 1

do $$
begin
  if not exists (
    select 1
      from information_schema.columns
     where table_schema = 'public'
       and table_name = 'accounts'
       and column_name = 'kyc_identity_name'
  ) then
    raise exception 'probe-00044 missing accounts.kyc_identity_name';
  end if;
end $$;

select 1 as ok;
