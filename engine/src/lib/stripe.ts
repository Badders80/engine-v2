/**
 * Zero-SDK Stripe gateway and HMAC-SHA256 webhook signature verifier.
 * PLAN.md step 8.
 *
 * All Stripe credentials (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) live on
 * the engine only. The website never holds a Stripe secret.
 */

import { createHmac, timingSafeEqual } from 'node:crypto'

export const STRIPE_SECRET_KEY_ENV = 'STRIPE_SECRET_KEY'
export const STRIPE_WEBHOOK_SECRET_ENV = 'STRIPE_WEBHOOK_SECRET'
export const STRIPE_API_BASE = 'https://api.stripe.com/v1'
export const STRIPE_SIGNATURE_TOLERANCE_SECONDS = 300

export type StripeIdentitySessionInput = {
  accountId: string
  email: string
  returnUrl: string
  horseLegalName?: string
  stake?: number
}

export type StripeIdentityLastError = {
  code: string | null
  reason: string | null
}

export type StripeVerifiedName = {
  fullName: string
  preferredName: string
}

export type StripeIdentitySession = {
  id: string
  url: string
  status: 'requires_input' | 'processing' | 'verified' | 'canceled'
  /** Complete Stripe verified name; retained for audit. */
  verifiedName?: string | null
  /** First name plus the complete surname; used as the contract name. */
  preferredVerifiedName?: string | null
  lastError?: StripeIdentityLastError | null
}

export function identityLastError(data: Record<string, unknown>): StripeIdentityLastError | null {
  const error =
    typeof data.last_error === 'object' && data.last_error !== null
      ? (data.last_error as Record<string, unknown>)
      : null
  if (error === null) return null
  const code = typeof error.code === 'string' && error.code.trim() !== '' ? error.code.trim() : null
  const reason =
    typeof error.reason === 'string' && error.reason.trim() !== '' ? error.reason.trim() : null
  return code === null && reason === null ? null : { code, reason }
}

export function identityVerifiedName(data: Record<string, unknown>): StripeVerifiedName | null {
  const outputs =
    typeof data.verified_outputs === 'object' && data.verified_outputs !== null
      ? (data.verified_outputs as Record<string, unknown>)
      : null
  if (outputs === null) return null
  const first =
    typeof outputs.first_name === 'string'
      ? outputs.first_name.trim().replace(/\s+/g, ' ')
      : ''
  const last =
    typeof outputs.last_name === 'string'
      ? outputs.last_name.trim().replace(/\s+/g, ' ')
      : ''
  if (first === '' || last === '') return null
  const preferredFirst = first.split(' ')[0]
  return {
    fullName: `${first} ${last}`,
    preferredName: `${preferredFirst} ${last}`,
  }
}

export type StripeCheckoutSessionInput = {
  dslId: string
  accountId: string
  /** The frozen `checkout_sessions` row. The webhook reads it, not the live DSL. */
  checkoutId: string
  horseLegalName: string
  stake: number
  amountNzd: number
  executedDate: string
  stripeIdentityId: string | null
  successUrl: string
  cancelUrl: string
  customerEmail?: string
  paymentModel?: 'subscription_float' | 'upfront'
  monthlyAmountNzd?: number
  billingStartsLabel?: string
  finalBillingLabel?: string
}

export type StripeCheckoutSession = {
  id: string
  url: string
}

export type StripeMonthlySubscriptionInput = {
  saleId: string
  contractId: string
  dslId: string
  accountId: string
  horseLegalName: string
  stake: number
  customerId: string
  paymentMethodId: string
  monthlyAmountNzd: number
  billingCycleAnchorUnix: number
  cancelAtUnix: number
}

export type StripeSubscription = {
  id: string
  status: string
}

export interface StripeGateway {
  createIdentitySession(input: StripeIdentitySessionInput): Promise<StripeIdentitySession>
  retrieveIdentitySession(sessionId: string): Promise<StripeIdentitySession>
  createCheckoutSession(input: StripeCheckoutSessionInput): Promise<StripeCheckoutSession>
  retrievePaymentIntentPaymentMethod?(paymentIntentId: string): Promise<string | null>
  createMonthlySubscription?(input: StripeMonthlySubscriptionInput): Promise<StripeSubscription>
}

export type StripeWebhookEvent = {
  id: string
  type: string
  data: {
    object: Record<string, unknown>
  }
}

/**
 * Verifies a `Stripe-Signature` header (`t=<unix>,v1=<hex>`) against the raw
 * request payload using HMAC-SHA256 and a 300-second replay tolerance.
 */
export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string,
  nowUnixSeconds: number = Math.floor(Date.now() / 1000),
): StripeWebhookEvent {
  if (!webhookSecret || webhookSecret.trim() === '') {
    throw new Error(`${STRIPE_WEBHOOK_SECRET_ENV} must be configured to verify webhooks`)
  }
  if (!signatureHeader || signatureHeader.trim() === '') {
    throw new Error('missing Stripe-Signature header')
  }

  let timestampRaw: string | null = null
  const signatures: string[] = []

  for (const part of signatureHeader.split(',')) {
    const [key, value] = part.trim().split('=', 2)
    if (key === 't' && value) {
      timestampRaw = value
    } else if (key === 'v1' && value) {
      signatures.push(value)
    }
  }

  if (timestampRaw === null || signatures.length === 0) {
    throw new Error('malformed Stripe-Signature header')
  }

  const timestamp = Number(timestampRaw)
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    throw new Error('invalid Stripe-Signature timestamp')
  }

  if (Math.abs(nowUnixSeconds - timestamp) > STRIPE_SIGNATURE_TOLERANCE_SECONDS) {
    throw new Error('Stripe-Signature timestamp is outside tolerance')
  }

  const signedPayload = `${timestampRaw}.${rawBody}`
  const expectedHex = createHmac('sha256', webhookSecret).update(signedPayload, 'utf8').digest('hex')
  const expectedBuf = Buffer.from(expectedHex, 'hex')

  const matched = signatures.some((candidate) => {
    if (!/^[0-9a-fA-F]+$/.test(candidate) || candidate.length !== expectedHex.length) {
      return false
    }
    const candidateBuf = Buffer.from(candidate, 'hex')
    return timingSafeEqual(expectedBuf, candidateBuf)
  })

  if (!matched) {
    throw new Error('Stripe-Signature HMAC verification failed')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawBody)
  } catch {
    throw new Error('webhook payload is not valid JSON')
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    typeof (parsed as Record<string, unknown>).type !== 'string' ||
    typeof (parsed as Record<string, unknown>).data !== 'object' ||
    (parsed as Record<string, unknown>).data === null
  ) {
    throw new Error('webhook payload does not match a Stripe Event shape')
  }

  return parsed as StripeWebhookEvent
}

function encodeForm(pairs: [string, string][]): string {
  const params = new URLSearchParams()
  for (const [k, v] of pairs) {
    params.append(k, v)
  }
  return params.toString()
}

export function createStripeGatewayFromEnv(
  env: Record<string, string | undefined> = process.env,
): StripeGateway {
  const secretKey = env[STRIPE_SECRET_KEY_ENV]
  if (!secretKey || secretKey.trim() === '') {
    throw new Error(`${STRIPE_SECRET_KEY_ENV} must be set on the engine`)
  }

  async function postForm(
    path: string,
    pairs: [string, string][],
    idempotencyKey?: string,
  ): Promise<Record<string, unknown>> {
    const response = await fetch(`${STRIPE_API_BASE}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(idempotencyKey === undefined ? {} : { 'Idempotency-Key': idempotencyKey }),
      },
      body: encodeForm(pairs),
    })

    const body = (await response.json()) as Record<string, unknown>
    if (!response.ok) {
      const errObj = (body.error ?? {}) as Record<string, unknown>
      const message = typeof errObj.message === 'string' ? errObj.message : `HTTP ${response.status}`
      throw new Error(`Stripe API ${path} failed: ${message}`)
    }
    return body
  }

  async function getResource(path: string): Promise<Record<string, unknown>> {
    const response = await fetch(`${STRIPE_API_BASE}${path}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
    })

    const body = (await response.json()) as Record<string, unknown>
    if (!response.ok) {
      const errObj = (body.error ?? {}) as Record<string, unknown>
      const message = typeof errObj.message === 'string' ? errObj.message : `HTTP ${response.status}`
      throw new Error(`Stripe API ${path} failed: ${message}`)
    }
    return body
  }

  return {
    async createIdentitySession(input) {
      const data = await postForm('/identity/verification_sessions', [
        ['type', 'document'],
        ['return_url', input.returnUrl],
        ['metadata[account_id]', input.accountId],
        ['metadata[email]', input.email],
        ...(input.horseLegalName === undefined
          ? []
          : ([['metadata[horse_legal_name]', input.horseLegalName]] as [string, string][])),
        ...(input.stake === undefined
          ? []
          : ([['metadata[stake]', String(input.stake)]] as [string, string][])),
        ['options[document][allowed_types][0]', 'driving_license'],
        ['options[document][allowed_types][1]', 'passport'],
        ['options[document][require_live_capture]', 'true'],
        ['options[document][require_matching_selfie]', 'true'],
      ])
      return {
        id: String(data.id ?? ''),
        url: String(data.url ?? ''),
        status: (data.status as StripeIdentitySession['status']) ?? 'requires_input',
        verifiedName: null,
        preferredVerifiedName: null,
        lastError: identityLastError(data),
      }
    },

    async retrieveIdentitySession(sessionId) {
      const params = new URLSearchParams()
      params.append('expand[]', 'verified_outputs')
      const data = await getResource(
        `/identity/verification_sessions/${encodeURIComponent(sessionId)}?${params.toString()}`,
      )
      const verified = identityVerifiedName(data)
      return {
        id: String(data.id ?? ''),
        url: String(data.url ?? ''),
        status: (data.status as StripeIdentitySession['status']) ?? 'requires_input',
        verifiedName: verified?.fullName ?? null,
        preferredVerifiedName: verified?.preferredName ?? null,
        lastError: identityLastError(data),
      }
    },

    async createCheckoutSession(input) {
      const amountCents = Math.round(input.amountNzd * 100)
      const isRecurring = input.paymentModel === 'subscription_float'
      const pairs: [string, string][] = [
        ['mode', 'payment'],
        ['success_url', input.successUrl],
        ['cancel_url', input.cancelUrl],
        ['line_items[0][quantity]', '1'],
        ['line_items[0][price_data][currency]', 'nzd'],
        ['line_items[0][price_data][unit_amount]', String(amountCents)],
        [
          'line_items[0][price_data][product_data][name]',
          `${input.horseLegalName} — ${input.stake}% Leasehold Stake`,
        ],
        ['metadata[checkout_id]', input.checkoutId],
        ['metadata[dsl_id]', input.dslId],
        ['metadata[account_id]', input.accountId],
        ['metadata[stake]', String(input.stake)],
        ['metadata[amount_nzd]', String(input.amountNzd)],
        ['metadata[executed_date]', input.executedDate],
      ]
      if (input.customerEmail !== undefined && input.customerEmail.trim() !== '') {
        pairs.push(['customer_email', input.customerEmail.trim()])
      }
      if (isRecurring) {
        pairs.push(['customer_creation', 'always'])
        pairs.push(['payment_intent_data[setup_future_usage]', 'off_session'])
        const monthlyText =
          input.monthlyAmountNzd !== undefined && input.billingStartsLabel !== undefined
            ? `5 months upfront (3-month refundable deposit, current month, and 1 month in advance). Monthly fee of $${input.monthlyAmountNzd} NZD billed automatically on the 1st of each month from ${input.billingStartsLabel}.`
            : '5 months upfront (3-month refundable deposit, current month, and 1 month in advance). Ongoing monthly fee billed automatically on the 1st of each month.'
        pairs.push(['line_items[0][price_data][product_data][description]', monthlyText])
        if (input.monthlyAmountNzd !== undefined && input.billingStartsLabel !== undefined) {
          const rangeText =
            input.finalBillingLabel !== undefined
              ? `from ${input.billingStartsLabel} to ${input.finalBillingLabel}`
              : `starting ${input.billingStartsLabel}`
          pairs.push([
            'custom_text[submit][message]',
            `Your card will be billed $${input.monthlyAmountNzd} NZD on the 1st of each month ${rangeText} (your final month is already covered by the month paid in advance).`,
          ])
        }
      } else if (input.paymentModel === 'upfront') {
        pairs.push([
          'line_items[0][price_data][product_data][description]',
          'Full upfront lease payment (GST inclusive). No recurring monthly charges.',
        ])
      }
      if (input.stripeIdentityId !== null) {
        pairs.push(['metadata[stripe_identity_id]', input.stripeIdentityId])
      }

      const data = await postForm('/checkout/sessions', pairs)
      return {
        id: String(data.id ?? ''),
        url: String(data.url ?? ''),
      }
    },

    async retrievePaymentIntentPaymentMethod(paymentIntentId) {
      const data = await getResource(
        `/payment_intents/${encodeURIComponent(paymentIntentId)}`,
      )
      const pm = data.payment_method
      if (typeof pm === 'string' && pm.trim() !== '') return pm.trim()
      if (typeof pm === 'object' && pm !== null && typeof (pm as Record<string, unknown>).id === 'string') {
        const id = String((pm as Record<string, unknown>).id).trim()
        return id === '' ? null : id
      }
      return null
    },

    async createMonthlySubscription(input) {
      const monthlyCents = Math.round(input.monthlyAmountNzd * 100)
      const pairs: [string, string][] = [
        ['customer', input.customerId],
        ['default_payment_method', input.paymentMethodId],
        ['items[0][price_data][currency]', 'nzd'],
        ['items[0][price_data][unit_amount]', String(monthlyCents)],
        ['items[0][price_data][recurring][interval]', 'month'],
        [
          'items[0][price_data][product_data][name]',
          `${input.horseLegalName} — ${input.stake}% Monthly Lease Fee`,
        ],
        ['billing_cycle_anchor', String(input.billingCycleAnchorUnix)],
        ['proration_behavior', 'none'],
        ['cancel_at', String(input.cancelAtUnix)],
        ['metadata[sale_id]', input.saleId],
        ['metadata[contract_id]', input.contractId],
        ['metadata[dsl_id]', input.dslId],
        ['metadata[account_id]', input.accountId],
        ['metadata[stake]', String(input.stake)],
      ]
      const data = await postForm('/subscriptions', pairs, `sub-${input.saleId}`)
      return {
        id: String(data.id ?? ''),
        status: String(data.status ?? 'active'),
      }
    },
  }
}
