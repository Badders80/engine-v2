-- 00045_stripe_subscriptions.sql
-- Tracks recurring monthly Stripe Subscriptions created after a
-- subscription_float sale settles. Kept in its own table (same convention as
-- public.sale_followups in 00035_executed_pack.sql) so public.sales remains
-- append-only and immutable.

create table if not exists public.sale_subscriptions (
  id uuid primary key default gen_random_uuid(),
  -- FK deliberately omitted: TRUNCATE-probe semantics on public.sales must
  -- stay append-only (FK checks abort before triggers).
  sale_id uuid not null unique,
  stripe_customer_id text,
  stripe_payment_method_id text,
  stripe_subscription_id text unique,
  monthly_amount_nzd numeric(10, 2) not null check (monthly_amount_nzd > 0),
  currency text not null default 'nzd' check (currency = 'nzd'),
  billing_starts_at timestamptz not null,
  cancel_at timestamptz not null,
  status text not null
    check (status in ('pending', 'active', 'past_due', 'canceled', 'completed', 'failed')),
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (cancel_at > billing_starts_at)
);

alter table public.sale_subscriptions enable row level security;

grant select, insert, update on public.sale_subscriptions to service_role;
grant select on public.sale_subscriptions to authenticated;

create policy sale_subscriptions_read_own
  on public.sale_subscriptions
  for select
  using (
    exists (
      select 1 from public.sales s
       where s.id = sale_id
         and s.user_id = auth.uid()
    )
  );

comment on table public.sale_subscriptions is
  'Recurring Stripe monthly billing records for subscription_float sales. Final bill occurs 1 month before lease expiry; 3-month refundable deposit is returned at expiry.';
