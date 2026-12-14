/**
 * MyStable reader (`website/src/lib/mystable.ts`). PLAN.md step 8 (`PLAN.md:238`, `:316`).
 *
 * This is the single file in `website/src/` that queries `accounts` and `sales`
 * under the signed-in investor's JWT (migration `00009_website_read_policies.sql:70-78`).
 * Every other `.from(...)` in `website/src/` targets `dsls`.
 *
 * A checkout return (`?session_id=cs_...`) whose `stripe_session_id` has not
 * yet been written by the webhook is reported as `pending` and never described
 * as owned (`PLAN.md:222`, `:238`).
 */

import type { SupabaseClient } from '@supabase/supabase-js'

import type { KycStatus } from './kycStatus'

export type { KycStatus }

export type AccountWireRow = {
  id: string
  first_name?: string | null
  last_name?: string | null
  full_name?: string | null
  email: string
  kyc_status: KycStatus
  legal_name_confirmed_at?: string | null
  kyc_verified_name?: string | null
  kyc_failure_notified_at?: string | null
  created_at: string
}

export type AccountProfile = {
  id: string
  firstName: string
  lastName: string
  fullName: string
  email: string
  kycStatus: KycStatus
  legalNameConfirmedAt: string | null
  kycVerifiedName: string | null
  kycFailureNotifiedAt: string | null
  createdAt: string
}

export type SaleWireRow = {
  id: string
  dsl_id: string
  user_id: string
  printed_name: string
  email: string
  stake: number
  amount: number
  stripe_session_id: string
  stripe_identity_id: string | null
  pds_markdown: string
  sa_markdown: string
  pds_hash: string
  sa_hash: string
  contract_id: string
  executed_pack_pdf_hash: string
  created_at: string
}

export type FollowupWireRow = {
  sale_id: string
  kind: 'confirmation_email' | 'investor_pack_delivery' | 'proof_of_address'
  status: string
  attachment_sha256: string | null
  resend_message_id: string | null
  operator: string | null
  evidence_path: string | null
  requested_at: string | null
  sent_at: string | null
}

export type SaleFollowup = {
  kind: FollowupWireRow['kind']
  status: string
  attachmentSha256: string | null
  resendMessageId: string | null
  operator: string | null
  evidencePath: string | null
  requestedAt: string | null
  sentAt: string | null
}

export type SubscriptionWireRow = {
  sale_id: string
  stripe_subscription_id: string | null
  monthly_amount_nzd: number | string
  billing_starts_at: string
  cancel_at: string
  status: string
}

export type SaleSubscription = {
  stripeSubscriptionId: string | null
  monthlyAmountNzd: number
  billingStartsAt: string
  cancelAt: string
  status: string
}

export type SaleRecord = {
  id: string
  dslId: string
  userId: string
  printedName: string
  email: string
  stake: number
  amount: number
  stripeSessionId: string
  stripeIdentityId: string | null
  pdsMarkdown: string
  saMarkdown: string
  pdsHash: string
  saHash: string
  contractId: string
  executedPackPdfHash: string
  followups: SaleFollowup[]
  subscription?: SaleSubscription | null
  createdAt: string
}

export type MyStableView = {
  account: AccountProfile | null
  sales: SaleRecord[]
  pendingSessionId: string | null
  pendingNotice: string | null
}

export const PENDING_CHECKOUT_NOTICE =
  'Payment confirmation is pending from Stripe. This stake is pending settlement and is not recorded until the sale row is written.'

const ACCOUNT_SELECT = 'id, first_name, last_name, full_name, email, kyc_status, legal_name_confirmed_at, kyc_verified_name, kyc_failure_notified_at, created_at'

const SALE_SELECT = [
  'id',
  'dsl_id',
  'user_id',
  'printed_name',
  'email',
  'stake',
  'amount',
  'stripe_session_id',
  'stripe_identity_id',
  'pds_markdown',
  'sa_markdown',
  'pds_hash',
  'sa_hash',
  'contract_id',
  'executed_pack_pdf_hash',
  'created_at',
].join(', ')

const FOLLOWUP_SELECT = [
  'sale_id',
  'kind',
  'status',
  'attachment_sha256',
  'resend_message_id',
  'operator',
  'evidence_path',
  'requested_at',
  'sent_at',
].join(', ')

const SUBSCRIPTION_SELECT = [
  'sale_id',
  'stripe_subscription_id',
  'monthly_amount_nzd',
  'billing_starts_at',
  'cancel_at',
  'status',
].join(', ')

export function toAccountProfile(row: AccountWireRow): AccountProfile {
  return {
    id: row.id,
    firstName: row.first_name ?? '',
    lastName: row.last_name ?? '',
    fullName: row.full_name ?? '',
    email: row.email,
    kycStatus: row.kyc_status,
    legalNameConfirmedAt: row.legal_name_confirmed_at ?? null,
    kycVerifiedName: row.kyc_verified_name ?? null,
    kycFailureNotifiedAt: row.kyc_failure_notified_at ?? null,
    createdAt: row.created_at,
  }
}

export function toSaleFollowup(row: FollowupWireRow): SaleFollowup {
  return {
    kind: row.kind,
    status: row.status,
    attachmentSha256: row.attachment_sha256,
    resendMessageId: row.resend_message_id,
    operator: row.operator,
    evidencePath: row.evidence_path,
    requestedAt: row.requested_at,
    sentAt: row.sent_at,
  }
}

export function toSaleSubscription(row: SubscriptionWireRow): SaleSubscription {
  return {
    stripeSubscriptionId: row.stripe_subscription_id,
    monthlyAmountNzd: Number(row.monthly_amount_nzd),
    billingStartsAt: row.billing_starts_at,
    cancelAt: row.cancel_at,
    status: row.status,
  }
}

export function toSaleRecord(row: SaleWireRow): SaleRecord {
  return {
    id: row.id,
    dslId: row.dsl_id,
    userId: row.user_id,
    printedName: row.printed_name,
    email: row.email,
    stake: Number(row.stake),
    amount: Number(row.amount),
    stripeSessionId: row.stripe_session_id,
    stripeIdentityId: row.stripe_identity_id,
    pdsMarkdown: row.pds_markdown,
    saMarkdown: row.sa_markdown,
    pdsHash: row.pds_hash,
    saHash: row.sa_hash,
    contractId: row.contract_id,
    executedPackPdfHash: row.executed_pack_pdf_hash,
    followups: [],
    subscription: null,
    createdAt: row.created_at,
  }
}

/**
 * Pure projection of the MyStable state.
 * When `checkoutSessionId` is present on return from Stripe Checkout and no
 * `sales` row carries that `stripeSessionId` yet, `pendingSessionId` is set
 * and `pendingNotice` states the purchase is pending — never owned.
 */
export function resolveMyStableView(input: {
  account: AccountProfile | null
  sales: SaleRecord[]
  checkoutSessionId?: string | null
}): MyStableView {
  const sessionId =
    typeof input.checkoutSessionId === 'string' && input.checkoutSessionId.trim() !== ''
      ? input.checkoutSessionId.trim()
      : null

  const matchedSale =
    sessionId !== null
      ? input.sales.some((sale) => sale.stripeSessionId === sessionId)
      : false

  const isPending = sessionId !== null && !matchedSale

  return {
    account: input.account,
    sales: input.sales,
    pendingSessionId: isPending ? sessionId : null,
    pendingNotice: isPending ? PENDING_CHECKOUT_NOTICE : null,
  }
}

/**
 * Reads only the signed-in account row (accounts, auth.uid() = id) without
 * pulling sales — the Slice A Verify and Sign guard uses this so the invest
 * page can decide access from the server-resolved session.
 */
export async function readAccountProfile(options: {
  client: SupabaseClient
}): Promise<AccountProfile | null> {
  const { data, error } = await options.client
    .from('accounts')
    .select(ACCOUNT_SELECT)
    .maybeSingle()

  if (error) {
    throw new Error(`readAccountProfile failed: ${error.message}`)
  }

  return data ? toAccountProfile(data as unknown as AccountWireRow) : null
}
export type SalePackRow = {
  userId: string
  contractId: string
  executedPackPdf: string
  executedPackPdfHash: string
}

/**
 * Slice D: the only other sales read. It is scoped to one checkout session and
 * the signed-in user; the route decodes the PostgREST bytea value.
 */
export async function readSalePackForUser(options: {
  client: SupabaseClient
  sessionId: string
}): Promise<SalePackRow | null> {
  const { data, error } = await options.client
    .from('sales')
    .select('user_id, contract_id, executed_pack_pdf, executed_pack_pdf_hash')
    .eq('stripe_session_id', options.sessionId)
    .maybeSingle()

  if (error) {
    throw new Error(`readSalePackForUser failed: ${error.message}`)
  }
  if (!data) return null
  return {
    userId: String(data.user_id),
    contractId: String(data.contract_id),
    executedPackPdf: String(data.executed_pack_pdf),
    executedPackPdfHash: String(data.executed_pack_pdf_hash),
  }
}

export async function readMyStable(options: {
  client?: SupabaseClient
  checkoutSessionId?: string | null
}): Promise<MyStableView> {
  if (!options.client) {
    return resolveMyStableView({
      account: null,
      sales: [],
      checkoutSessionId: options.checkoutSessionId,
    })
  }

  const client = options.client

  const { data: accountData, error: accountError } = await client
    .from('accounts')
    .select(ACCOUNT_SELECT)
    .maybeSingle()

  if (accountError) {
    throw new Error(`readMyStable accounts failed: ${accountError.message}`)
  }

  const { data: salesData, error: salesError } = await client
    .from('sales')
    .select(SALE_SELECT)

  if (salesError) {
    throw new Error(`readMyStable sales failed: ${salesError.message}`)
  }

  const account = accountData
    ? toAccountProfile(accountData as unknown as AccountWireRow)
    : null
  const sales = ((salesData ?? []) as unknown as SaleWireRow[]).map(toSaleRecord)

  // Slice D: follow-up statuses are read under sale_followups_read_own and
  // attached to their sale; a missing row is never invented.
  if (sales.length > 0) {
    const { data: followupData, error: followupError } = await client
      .from('sale_followups')
      .select(FOLLOWUP_SELECT)
      .in('sale_id', sales.map((sale) => sale.id))

    if (followupError) {
      throw new Error(`readMyStable sale_followups failed: ${followupError.message}`)
    }

    const byId = new Map<string, SaleFollowup[]>()
    for (const row of (followupData ?? []) as unknown as FollowupWireRow[]) {
      const list = byId.get(row.sale_id) ?? []
      list.push(toSaleFollowup(row))
      byId.set(row.sale_id, list)
    }
    for (const sale of sales) {
      sale.followups = byId.get(sale.id) ?? []
    }

    const { data: subscriptionData, error: subscriptionError } = await client
      .from('sale_subscriptions')
      .select(SUBSCRIPTION_SELECT)
      .in('sale_id', sales.map((sale) => sale.id))

    if (!subscriptionError) {
      const subBySaleId = new Map<string, SaleSubscription>()
      for (const row of (subscriptionData ?? []) as unknown as SubscriptionWireRow[]) {
        subBySaleId.set(row.sale_id, toSaleSubscription(row))
      }
      for (const sale of sales) {
        sale.subscription = subBySaleId.get(sale.id) ?? null
      }
    }
  }

  return resolveMyStableView({
    account,
    sales,
    checkoutSessionId: options.checkoutSessionId,
  })
}
