-- 00043_kyc_outcomes.sql
-- Sprint 11 Slice 2A: retain the Stripe Identity session and the latest provider
-- outcome so a pending check can resume and a recoverable failure can be reviewed.
-- No identity image, passport/licence scan or selfie is stored in this database.

alter table public.accounts
  add column if not exists stripe_identity_session_id text,
  add column if not exists kyc_last_error_code text,
  add column if not exists kyc_last_error_reason text,
  add column if not exists kyc_failure_notified_at timestamptz;

comment on column public.accounts.stripe_identity_session_id is
  'Latest Stripe Identity VerificationSession id; provider reference only.';
comment on column public.accounts.kyc_last_error_code is
  'Latest Stripe Identity last_error.code for operator follow-up.';
comment on column public.accounts.kyc_last_error_reason is
  'Latest Stripe Identity last_error.reason for operator follow-up.';
comment on column public.accounts.kyc_failure_notified_at is
  'When the founder KYC lead alert was recorded, making the buyer notification truthful.';
