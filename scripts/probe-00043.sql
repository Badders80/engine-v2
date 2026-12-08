-- probe-00043.sql
-- Acceptance probes for 00043_kyc_outcomes.sql. Local stack only.
-- expect: 1

do $$
declare
  v_missing text[];
begin
  select array_agg(required.column_name order by required.column_name)
    into v_missing
    from (
      values
        ('stripe_identity_session_id'),
        ('kyc_last_error_code'),
        ('kyc_last_error_reason'),
        ('kyc_failure_notified_at')
    ) as required(column_name)
   where not exists (
     select 1
       from information_schema.columns c
      where c.table_schema = 'public'
        and c.table_name = 'accounts'
        and c.column_name = required.column_name
   );

  if v_missing is not null then
    raise exception 'probe-00043 missing accounts columns: %', array_to_string(v_missing, ', ');
  end if;
end $$;

select 1 as ok;
