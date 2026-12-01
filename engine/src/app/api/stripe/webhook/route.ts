/**
 * Engine Stripe webhook endpoint. PLAN.md step 8 (`PLAN.md:232-238`, `:316`).
 *
 * Verifies `Stripe-Signature` with HMAC-SHA256 against the raw body, then
 * delegates to `recordWebhookEvent` to update KYC status or write the frozen
 * sale row (`sales`) and decrement `dsls.stake_remaining`.
 */

import { NextResponse } from 'next/server'

import { createEmailSenderFromEnv, type EmailSender } from '@/lib/email'
import { recordWebhookEvent } from '@/lib/purchase'
import { createSupabasePurchaseStore } from '@/lib/purchaseStoreSupabase'
import { STRIPE_WEBHOOK_SECRET_ENV, verifyStripeSignature } from '@/lib/stripe'

export async function POST(request: Request): Promise<NextResponse> {
  const rawBody = await request.text()
  const signature = request.headers.get('stripe-signature')
  const secret = process.env[STRIPE_WEBHOOK_SECRET_ENV] ?? ''

  let event
  try {
    event = verifyStripeSignature(rawBody, signature, secret)
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        reason: error instanceof Error ? error.message : 'webhook signature verification failed',
      },
      { status: 400 },
    )
  }

  try {
    const store = createSupabasePurchaseStore()
    // Resolve email configuration only if this event actually sends a message.
    // A verified Identity event must not fail because Slice C excludes email.
    const emailSender: EmailSender = {
      get founderEmail() {
        return createEmailSenderFromEnv().founderEmail
      },
      async send(message) {
        return createEmailSenderFromEnv().send(message)
      },
    }
    const result = await recordWebhookEvent(event, store, emailSender)
    if (!result.ok) {
      console.error('stripe webhook refused', {
        eventId: event.id,
        eventType: event.type,
        reason: result.reason,
      })
      return NextResponse.json(result, { status: 400 })
    }
    console.info('stripe webhook handled', {
      eventId: event.id,
      eventType: event.type,
      action: result.value.action,
    })
    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    console.error('stripe webhook failed', {
      eventId: event.id,
      eventType: event.type,
      reason: error instanceof Error ? error.message : 'webhook execution failed',
    })
    return NextResponse.json(
      { ok: false, reason: error instanceof Error ? error.message : 'webhook execution failed' },
      { status: 500 },
    )
  }
}
