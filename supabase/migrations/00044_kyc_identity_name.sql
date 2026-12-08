-- 00044_kyc_identity_name.sql
-- Sprint 11 Slice 2A name policy: retain Stripe's complete verified identity name
-- for audit, while kyc_verified_name holds the first-name-plus-surname contract
-- name used by the UI, PDS/SA and signature.

alter table public.accounts
  add column if not exists kyc_identity_name text;

comment on column public.accounts.kyc_identity_name is
  'Complete verified name returned by Stripe Identity; audit source only.';
comment on column public.accounts.kyc_verified_name is
  'Contract name: first name plus full surname, derived from Stripe verified_outputs.';
