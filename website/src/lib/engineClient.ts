/**
 * HTTP client from the public website to the engine's purchase API
 * (`website/src/lib/engineClient.ts`). PLAN.md step 8 (`PLAN.md:23`, `:224-239`, `:290`).
 *
 * The website never imports from `engine/`, never holds a payment credential,
 * never computes retail or checkout prices, and never compiles legal templates.
 * Every quote figure, compiled document, identity session, and checkout URL
 * comes from the engine over HTTP.
 */

import { isPurchaseEnabled, WEBSITE_BUY_ENABLED_ENV } from './purchaseAvailability'

export { WEBSITE_BUY_ENABLED_ENV } from './purchaseAvailability'

export const WEBSITE_ENGINE_URL_ENV = 'WEBSITE_ENGINE_URL'
export const WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV = 'WEBSITE_ENGINE_ACCESS_CLIENT_ID'
export const WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV = 'WEBSITE_ENGINE_ACCESS_CLIENT_SECRET'
export const WEBSITE_ENGINE_INTERNAL_TOKEN_ENV = 'WEBSITE_ENGINE_INTERNAL_TOKEN'

/**
 * Verbatim refund sentence (`OUTCOME.md:56`). Contains zero day-count expressions.
 */
export const BUY_FLOW_REFUND_SENTENCE =
  'If the horse is retired or the lease ends early, the leaseholder receives a pro-rata refund of the unused lease fee for the full months remaining.'

/**
 * The 4 NZTR declarations for the Syndicate Agreement.
 * Legacy port from purchase-flow-modal.tsx — exactly 4 declarations per NZTR rules.
 */
export const NZTR_DECLARATIONS = [
  'I am at least 18 years of age.',
  'I am not subject to any racing disqualification or exclusion order.',
  'I have provided verified proof of identity acceptable to the Syndicate Manager.',
  'I understand participation is strictly as a leaseholder and confers no direct ownership.',
] as const

/**
 * @deprecated Use NZTR_DECLARATIONS instead. Kept for backward compatibility during migration.
 */
export const BUY_FLOW_SA_DECLARATIONS = [
  ...NZTR_DECLARATIONS,
  'I am acquiring the stake as the true beneficial owner.',
  'I accept Evolution Stables Ltd as the syndicate manager and agree to be bound by the NZTR Rules of Racing and Welfare Guidelines.',
  'I understand that participation is a fixed-term leasehold interest and does not confer direct equity ownership.',
  'I will complete identity verification before payment.',
  'I will provide proof of address when requested by the Syndicate Manager.',
] as const

export type EnginePurchaseQuote = {
  dslId: string
  horseLegalName: string
  paymentModel: 'subscription_float' | 'upfront'
  stake: number
  effectiveMinStake: number
  maxStake: number
  step: number
  initialPaymentNzd: number
  monthlyPaymentNzd: number
  termStart: string
  endDate: string
  termMonths: number
  investorSplit: number
  refundSentence: string
}

export type EngineCompiledDocuments = {
  account: { id: string; fullName: string; email: string; kycStatus: string }
  quote: EnginePurchaseQuote
  pack: { pds: { markdown: string; hash: string }; sa: { markdown: string; hash: string }; version: string }
  declarations: readonly string[]
}

export type EngineIdentityOutcome =
  | { status: 'verified'; fullName: string; stripeIdentityId: string | null }
  | { status: 'verification_required'; verificationSessionId: string; verificationUrl: string }

export type EngineCheckoutSession = {
  checkoutSessionId: string
  checkoutUrl: string
  quote: EnginePurchaseQuote
}

/**
 * Determines whether the Buy Now control may render on a listing (`PLAN.md:226`, `:318`).
 * Only `available` listings may ever show Buy Now, and only when `WEBSITE_BUY_ENABLED === 'true'`.
 * `coming_soon`, `fully_allocated`, and `completed` listings never render Buy Now under any flag.
 *
 * A listing whose stake is fully held by open Checkout attempts is still
 * `available`, but there is nothing to buy. Rendering Buy Now there sends a
 * buyer through five screens to be refused at Checkout, so the remaining
 * stake is part of the predicate.
 */
export function canRenderBuyNow(
  status: string,
  buyEnabledEnv: string | undefined = process.env[WEBSITE_BUY_ENABLED_ENV],
  stakeRemaining: number,
): boolean {
  if (status !== 'available') {
    return false
  }
  if (!(stakeRemaining > 0)) {
    return false
  }
  return isPurchaseEnabled(buyEnabledEnv)
}

/**
 * Enforces that a listing's `investorSplit` is present before rendering buy copy (`PLAN.md:219`, `:230`).
 * Never falls back to any default percentage.
 */
export function requireInvestorSplit(investorSplit: number | null): number {
  if (investorSplit === null || !Number.isFinite(investorSplit)) {
    throw new Error('Listing is missing required investor_split')
  }
  return investorSplit
}

/**
 * Verifies that the buyer has ticked PDS acceptance, SA acceptance, and all four
 * NZTR declarations before advancing past Screen 2 (`PLAN.md:232`).
 */
export function allDocumentsAccepted(input: {
  pdsAccepted: boolean
  saAccepted: boolean
  declarationsAccepted: readonly string[]
  typedSignature: string
  fullName?: string
}): boolean {
  if (!input.pdsAccepted || !input.saAccepted) return false
  const typed = input.typedSignature.trim()
  if (typed === '') return false
  if (input.fullName !== undefined && typed !== input.fullName.trim()) return false
  const accepted = new Set(input.declarationsAccepted)
  return NZTR_DECLARATIONS.every((declaration) => accepted.has(declaration))
}

function resolveEngineBaseUrl(baseUrl?: string): string {
  const raw = baseUrl ?? process.env[WEBSITE_ENGINE_URL_ENV] ?? ''
  const trimmed = raw.trim().replace(/\/+$/, '')
  if (!trimmed) {
    throw new Error(`${WEBSITE_ENGINE_URL_ENV} must be configured to call the engine purchase API`)
  }
  return trimmed
}

function resolveEngineToken(token?: string): string {
  const raw = token ?? process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV] ?? ''
  const trimmed = raw.trim()
  if (!trimmed) {
    throw new Error(`${WEBSITE_ENGINE_INTERNAL_TOKEN_ENV} must be configured to call the engine purchase API`)
  }
  return trimmed
}

function resolveAccessValue(name: string): string {
  const value = (process.env[name] ?? '').trim()
  if (!value) {
    throw new Error(`${name} must be configured to pass Cloudflare Access`)
  }
  return value
}

export class EngineApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'EngineApiError'
  }
}

async function postEngineJson<T>(
  path: string,
  payload: Record<string, unknown>,
  baseUrl?: string,
  token?: string,
): Promise<T> {
  const origin = resolveEngineBaseUrl(baseUrl)
  const accessClientId = resolveAccessValue(WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV)
  const accessClientSecret = resolveAccessValue(WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV)
  const internalToken = resolveEngineToken(token)
  const response = await fetch(`${origin}${path}`, {
    method: 'POST',
    headers: {
      'CF-Access-Client-Id': accessClientId,
      'CF-Access-Client-Secret': accessClientSecret,
      Authorization: `Bearer ${internalToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
  })

  const data = (await response.json()) as {
    ok?: boolean
    reason?: string
    value?: T
  }
  if (!response.ok || data.ok !== true) {
    throw new EngineApiError(
      typeof data.reason === 'string' && data.reason.trim() !== ''
        ? data.reason
        : `Engine request ${path} failed with HTTP ${response.status}`,
      response.status,
    )
  }
  if (data.value === undefined) {
    throw new EngineApiError(`Engine response ${path} is missing its value`, response.status)
  }
  return data.value
}

export async function fetchEngineQuote(
  input: { dslId: string; stake?: number },
  baseUrl?: string,
): Promise<EnginePurchaseQuote> {
  return postEngineJson<EnginePurchaseQuote>(
    '/api/purchase/quote',
    input,
    baseUrl,
  )
}

export async function fetchEngineDocuments(
  input: { dslId: string; accountId: string; stake: number; executedDate?: string },
  baseUrl?: string,
): Promise<EngineCompiledDocuments> {
  return postEngineJson<EngineCompiledDocuments>('/api/purchase/documents', input, baseUrl)
}

export async function postEngineIdentity(
  input: {
    accountId: string
    acceptance: {
      pdsAccepted: boolean
      saAccepted: boolean
      declarationsAccepted: readonly string[]
      typedSignature: string
    }
    confirmedFullName?: string
    returnUrl: string
  },
  baseUrl?: string,
): Promise<EngineIdentityOutcome> {
  return postEngineJson<EngineIdentityOutcome>(
    '/api/purchase/identity',
    input,
    baseUrl,
  )
}

export async function postEngineCheckout(
  input: {
    dslId: string
    accountId: string
    stake: number
    acceptance: {
      pdsAccepted: boolean
      saAccepted: boolean
      declarationsAccepted: readonly string[]
      typedSignature: string
    }
    stripeIdentityId?: string | null
    successUrl: string
    cancelUrl: string
  },
  baseUrl?: string,
): Promise<EngineCheckoutSession> {
  return postEngineJson<EngineCheckoutSession>('/api/purchase/checkout', input, baseUrl)
}
