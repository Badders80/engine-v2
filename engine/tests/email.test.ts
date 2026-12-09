/**
 * Hermetic tests for Step 9 — the transactional emails (`engine/src/lib/email.ts`)
 * and their wiring in `openCheckoutSession` and `recordWebhookEvent` (`engine/src/lib/purchase.ts`).
 *
 * Covers the locked 29-item Step 9 checklist:
 *   - Closed five-kind union (`EMAIL_KINDS`) and runtime rejection of an unknown kind
 *   - `buildBuyerSaleWrittenEmail` recipient (`sale.email`), stake, amount, and canonical MyStable URL
 *   - `buildBuyerKycFailedEmail` recipient (`account.email`)
 *   - `buildFounderSaleSucceededEmail` recipient (`sender.founderEmail`) and full sale facts
 *   - `buildFounderOurFaultFailureEmail` recipient (`sender.founderEmail`), `stage`, and `reason`
 *   - New `checkout.session.completed` (`idempotentReplay === false`) sends `buyer_sale_written` + `founder_sale_succeeded`
 *   - Replayed `checkout.session.completed` (`idempotentReplay === true`) sends zero emails
 *   - `requires_input` stores the provider reason and alerts buyer + founder; `canceled` resets KYC without a failure alert
 *   - `payment_intent.payment_failed` and `checkout.session.expired` write no `sales` row and send zero emails
 *   - `stripe.createCheckoutSession` failure in `openCheckoutSession` sends `founder_our_fault_failure` (`stage: 'checkout'`) and writes no `sales` row
 *   - Buyer-fault validation rejections in `openCheckoutSession` send zero founder emails
 *   - Our-fault webhook failures send `founder_our_fault_failure` (`stage: 'webhook'`) and leave no sale row: the sale is written by one atomic RPC
 */

import { describe, expect, it, vi } from 'vitest'

import { saveDsl, type SaveDslInput } from '../src/lib/dsl'
import {
  buildBuyerKycFailedEmail,
  buildBuyerSaleWrittenEmail,
  buildFounderKycFailedEmail,
  buildFounderOurFaultFailureEmail,
  buildFounderSaleSucceededEmail,
  createEmailSenderFromEnv,
  createInMemoryEmailSender,
  createLazyEmailSenderFromEnv,
  EMAIL_KINDS,
  MYSTABLE_URL,
  sendEngineEmail,
  type EmailDispatchInput,
} from '../src/lib/email'
import {
  openCheckoutSession,
  recordWebhookEvent,
  SA_DECLARATIONS,
} from '../src/lib/purchase'
import { createInMemoryPurchaseStore, type InMemoryPurchaseStore } from '../src/lib/purchaseStore'
import type { StripeGateway } from '../src/lib/stripe'
import type { DslStore } from '../src/lib/dslStore'
import { approvedDraft, seedStore as seedDslRecords } from './helpers/dsl-fixture'

function sampleSaveInput(store: DslStore): Promise<SaveDslInput> {
  return seedDslRecords(store, {
    horse: {
      slug: 'lady-ketchikan',
      legalName: 'Lady Ketchikan',
      foalingDate: '2022-09-14',
      sex: 'Mare',
      colour: 'Bay',
      breeder: 'Trelawney Stud',
      sireName: 'Savabeel',
      damName: 'Ketchikan',
    },
  }).then(({ horse, trainer, owner }) => ({
    horseId: horse.id,
    trainerId: trainer.id,
    ownerId: owner.id,
    dsl: approvedDraft({
      termStart: '2026-11-01',
      endDate: '2027-10-31',
      paymentModel: 'subscription_float',
      closeStyle: 'fourteen_day',
      status: 'available',
      published: true,
      wholesaleMonthlyPerPercent: 65,
      investorSplit: 70,
      listedStake: 20,
      minStake: 2.5,
      step: 2.5,
      distributionSchedule: 'Quarterly within 14 days of NZTR settlement',
    }),
  }))
}

async function seedStore(): Promise<{
  store: InMemoryPurchaseStore
  dslId: string
  accountId: string
}> {
  const store = createInMemoryPurchaseStore()
  const saved = await saveDsl(await sampleSaveInput(store), store)
  if (!saved.ok) throw new Error(saved.reason)

  const account = await store.insertAccount({
    id: 'acc-email-1',
    fullName: 'Aroha Williams',
    email: 'aroha@example.co.nz',
    kycStatus: 'verified',
      kycVerifiedName: 'Aroha Williams',
  })

  return { store, dslId: saved.value.dsl.id, accountId: account.id }
}


describe('Step 9 — EMAIL_KINDS and pure builders', () => {
  it('defines the exact EMAIL_KINDS and rejects any unknown kind at runtime', async () => {
    expect(EMAIL_KINDS).toEqual([
      'buyer_sale_written',
      'buyer_kyc_failed',
      'founder_sale_succeeded',
      'founder_kyc_failed',
      'founder_our_fault_failure',
    ])
    expect(EMAIL_KINDS).toHaveLength(5)

    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')
    await expect(
      sendEngineEmail(
        { kind: 'payment_declined_alert' } as unknown as EmailDispatchInput,
        sender,
      ),
    ).rejects.toThrow(/unrecognised email kind/)
    expect(sender.sent).toHaveLength(0)
  })

  it('builds all five messages with exact recipients and required fields', async () => {
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')
    const sale = {
      id: 'sale-1',
      dslId: 'dsl-1',
      userId: 'acc-1',
      printedName: 'Aroha Williams',
      email: 'aroha@example.co.nz',
      stake: 5,
      amount: 1775,
      stripeSessionId: 'cs_live_abc123',
      stripeIdentityId: 'vs_live_xyz',
      checkoutSessionId: 'checkout-1',
      stripeAmountTotal: 1775,
      stripeCurrency: 'nzd',
      pdsMarkdown: '# PDS',
      saMarkdown: '# SA',
      pdsHash: 'a'.repeat(64),
      saHash: 'b'.repeat(64),      contractId: 'ES-DSL-2026-900019',
      executedPackPdfHash: 'a'.repeat(64),
      wholesaleMonthlyPerPercent: null,
      retailMonthlyPerPercent: null,
      investorSplit: null,
      listedStake: null,
      minStake: null,
      step: null,
      endDate: null,
      paymentModelAtSale: null,
      closeStyle: null,
      distributionSchedule: null,
      termStart: null,
      termEnd: null,
      termMonths: null,
      trainerId: null,
      ownerId: null,
      createdAt: '2026-10-21T00:00:00.000Z',
    }
    const account = {
      id: 'acc-1',
      fullName: 'Aroha Williams',
      email: 'aroha@example.co.nz',
      kycStatus: 'failed' as const,
      kycIdentityName: null,
      stripeIdentitySessionId: null,
      kycLastErrorCode: null,
      kycLastErrorReason: null,
      kycFailureNotifiedAt: null,
      createdAt: '2026-10-21T00:00:00.000Z',
    }

    const buyerSale = buildBuyerSaleWrittenEmail({
      sale,
      horseLegalName: 'Lady Ketchikan',
    })
    expect(buyerSale.kind).toBe('buyer_sale_written')
    expect(buyerSale.to).toBe('aroha@example.co.nz')
    expect(buyerSale.text).toContain('5%')
    expect(buyerSale.text).toContain('$1775 NZD')
    expect(buyerSale.text).toContain(MYSTABLE_URL)
    expect(buyerSale.text).toContain('https://www.evolutionstables.nz/mystable')
    expect(buyerSale.html).toContain('cid:signature-image')
    expect(buyerSale.html).toContain('cid:monogram-footer')
    expect(buyerSale.html).toContain(MYSTABLE_URL)
    expect(buyerSale.attachments).toHaveLength(2)
    expect(buyerSale.attachments?.[0].contentId).toBe('signature-image')
    expect(buyerSale.attachments?.[1].contentId).toBe('monogram-footer')
    expect(buyerSale.attachments?.every((attachment) => attachment.contentBase64.length > 0)).toBe(true)

    const buyerKyc = buildBuyerKycFailedEmail({ account })
    expect(buyerKyc.kind).toBe('buyer_kyc_failed')
    expect(buyerKyc.to).toBe('aroha@example.co.nz')
    expect(buyerKyc.text).toContain('Aroha Williams')
    expect(buyerKyc.html).toContain('cid:signature-image')
    expect(buyerKyc.attachments).toHaveLength(2)

    const founderKyc = buildFounderKycFailedEmail(
      {
        account,
        horseLegalName: 'Lady Ketchikan',
        stake: '5',
        identitySessionId: 'vs_kyc_email_1',
        errorCode: 'document_expired',
        errorReason: 'The document is expired.',
      },
      sender,
    )
    expect(founderKyc.kind).toBe('founder_kyc_failed')
    expect(founderKyc.html).toBeUndefined()
    expect(founderKyc.attachments).toBeUndefined()
    expect(founderKyc.to).toBe('alex@evolutionstables.nz')
    expect(founderKyc.text).toContain('Lady Ketchikan')
    expect(founderKyc.text).toContain('vs_kyc_email_1')
    expect(founderKyc.text).toContain('document_expired')

    const founderSale = buildFounderSaleSucceededEmail(
      { sale, horseLegalName: 'Lady Ketchikan' },
      sender,
    )
    expect(founderSale.kind).toBe('founder_sale_succeeded')
    expect(founderSale.html).toBeUndefined()
    expect(founderSale.to).toBe('alex@evolutionstables.nz')
    expect(founderSale.text).toContain('Aroha Williams')
    expect(founderSale.text).toContain('aroha@example.co.nz')
    expect(founderSale.text).toContain('Lady Ketchikan')
    expect(founderSale.text).toContain('5%')
    expect(founderSale.text).toContain('$1775 NZD')
    expect(founderSale.text).toContain('cs_live_abc123')

    const founderFail = buildFounderOurFaultFailureEmail(
      { stage: 'webhook', reason: 'database connection lost' },
      sender,
    )
    expect(founderFail.kind).toBe('founder_our_fault_failure')
    expect(founderFail.to).toBe('alex@evolutionstables.nz')
    expect(founderFail.text).toContain('Stage: webhook')
    expect(founderFail.text).toContain('Reason: database connection lost')
  })

  it('validates environment variables in createEmailSenderFromEnv', () => {
    expect(() => createEmailSenderFromEnv({})).toThrow(
      /ENGINE_EMAIL_API_URL, ENGINE_EMAIL_API_KEY, ENGINE_EMAIL_FROM, ENGINE_FOUNDER_EMAIL/,
    )

    const configured = createEmailSenderFromEnv({
      ENGINE_EMAIL_API_URL: 'https://api.example.com/emails',
      ENGINE_EMAIL_API_KEY: 're_test_key',
      ENGINE_EMAIL_FROM: 'no-reply@evolutionstables.nz',
      ENGINE_FOUNDER_EMAIL: 'alex@evolutionstables.nz',
    })
    expect(configured.founderEmail).toBe('alex@evolutionstables.nz')
  })

  it('serialises Resend HTML and inline images without dropping the text fallback', async () => {
    const calls: Array<{ url: string; body: Record<string, unknown> }> = []
    vi.stubGlobal('fetch', vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), body: JSON.parse(String(init?.body)) as Record<string, unknown> })
      return new Response(JSON.stringify({ id: 'resend-email-1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    }))

    try {
      const sender = createEmailSenderFromEnv({
        ENGINE_EMAIL_API_URL: 'https://api.resend.com/emails',
        ENGINE_EMAIL_API_KEY: 're_test_key',
        ENGINE_EMAIL_FROM: 'no-reply@evolutionstables.nz',
        ENGINE_FOUNDER_EMAIL: 'alex@evolutionstables.nz',
      })
      const message = buildBuyerKycFailedEmail({
        account: {
          id: 'acc-inline',
          fullName: 'Aroha Williams',
          email: 'aroha@example.co.nz',
          kycStatus: 'failed',
          stripeIdentitySessionId: null,
          kycLastErrorCode: null,
          kycLastErrorReason: null,
          kycFailureNotifiedAt: null,
          createdAt: '2026-10-21T00:00:00.000Z',
        } as Parameters<typeof buildBuyerKycFailedEmail>[0]['account'],
      })

      await sender.send(message)

      expect(calls).toHaveLength(1)
      expect(calls[0].url).toBe('https://api.resend.com/emails')
      expect(calls[0].body.text).toBe(message.text)
      expect(calls[0].body.html).toContain('cid:signature-image')
      const attachments = calls[0].body.attachments as Array<Record<string, string>>
      expect(attachments).toHaveLength(2)
      expect(attachments[0]).toMatchObject({
        filename: 'signature.png',
        content_type: 'image/png',
        content_id: 'signature-image',
      })
      expect(attachments[0].content.length).toBeGreaterThan(0)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('does not require email configuration until a message is sent', () => {
    const lazy = createLazyEmailSenderFromEnv({})

    expect(() => lazy.founderEmail).toThrow(/ENGINE_EMAIL_API_URL/)
    expect(lazy).not.toHaveProperty('sent')
  })
})

describe('Step 9 — webhook email triggers and silence guarantees', () => {
  it('sends buyer_sale_written and founder_sale_succeeded once on a new checkout.session.completed, and zero emails on replay', async () => {
    const { store, dslId, accountId } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    const checkout = await store.reserveCheckoutSession({
      dslId,
      accountId,
      printedName: 'Aroha Williams',
      email: 'aroha@example.co.nz',
      horseLegalName: 'Lady Ketchikan',
      stake: 20,
      amountNzd: 7100,
      executedDate: '2026-10-21',
      pdsMarkdown: '# PDS',
      saMarkdown: '# SA',
      pdsHash: 'a'.repeat(64),
      saHash: 'b'.repeat(64),
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    })
    await store.attachStripeSession(checkout.id, 'cs_step9_1')
    await store.attachExecutedPack({
      checkoutId: checkout.id,
      contractId: 'ES-DSL-2026-900019',
      pdf: Buffer.from('executed pack'),
      pdfHash: 'fake-pack-hash',
    })

    const event = {
      id: 'evt_step9_sale',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_step9_1',
          payment_status: 'paid',
          amount_total: 710_000,
          currency: 'nzd',
          metadata: { checkout_id: checkout.id, stripe_identity_id: 'vs_step9_1' },
        },
      },
    }

    const first = await recordWebhookEvent(event, store, sender)
    expect(first.ok).toBe(true)
    expect(sender.sent).toHaveLength(2)
    expect(sender.sent[0].kind).toBe('buyer_sale_written')
    expect(sender.sent[0].to).toBe('aroha@example.co.nz')
    expect(sender.sent[0].text).toContain('20%')
    expect(sender.sent[0].text).toContain('$7100 NZD')
    expect(sender.sent[0].text).toContain('https://www.evolutionstables.nz/mystable')

    expect(sender.sent[1].kind).toBe('founder_sale_succeeded')
    expect(sender.sent[1].to).toBe('alex@evolutionstables.nz')
    expect(sender.sent[1].text).toContain('Aroha Williams')
    expect(sender.sent[1].text).toContain('aroha@example.co.nz')
    expect(sender.sent[1].text).toContain('Lady Ketchikan')
    expect(sender.sent[1].text).toContain('cs_step9_1')

    // Replay of the same session sends zero additional emails
    const replay = await recordWebhookEvent(event, store, sender)
    expect(replay.ok).toBe(true)
    if (replay.ok && replay.value.action === 'sale_written') {
      expect(replay.value.idempotentReplay).toBe(true)
    }
    expect(sender.sent).toHaveLength(2)
  })

  it('keeps the sale successful when post-sale email delivery is unavailable', async () => {
    const { store, dslId, accountId } = await seedStore()
    const checkout = await store.reserveCheckoutSession({
      dslId,
      accountId,
      printedName: 'Aroha Williams',
      email: 'aroha@example.co.nz',
      horseLegalName: 'Lady Ketchikan',
      stake: 20,
      amountNzd: 7100,
      executedDate: '2026-10-21',
      pdsMarkdown: '# PDS',
      saMarkdown: '# SA',
      pdsHash: 'a'.repeat(64),
      saHash: 'b'.repeat(64),
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    })
    await store.attachStripeSession(checkout.id, 'cs_step9_email_down')
    await store.attachExecutedPack({
      checkoutId: checkout.id,
      contractId: 'ES-DSL-2026-900020',
      pdf: Buffer.from('executed pack'),
      pdfHash: 'fake-pack-hash',
    })

    const result = await recordWebhookEvent(
      {
        id: 'evt_step9_email_down',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: 'cs_step9_email_down',
            payment_status: 'paid',
            amount_total: 710_000,
            currency: 'nzd',
            metadata: { checkout_id: checkout.id },
          },
        },
      },
      store,
      {
        founderEmail: 'alex@evolutionstables.nz',
        async send() {
          throw new Error('email transport unavailable')
        },
      },
    )

    expect(result.ok).toBe(true)
    if (!result.ok || result.value.action !== 'sale_written') return
    expect(result.value.idempotentReplay).toBe(false)
    expect(result.value.emailWarnings).toEqual([
      'email transport unavailable',
      'email transport unavailable',
    ])
    expect(await store.findSaleByStripeSessionId('cs_step9_email_down')).not.toBeNull()
  })

  it('records requires_input and alerts the founder, while canceled resets without a failure alert', async () => {
    const { store, accountId } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    await store.recordAccountKycOutcome(accountId, {
      kycStatus: 'pending',
      stripeIdentitySessionId: 'vs_kyc_1',
    })
    const requiresInput = await recordWebhookEvent(
      {
        id: 'evt_kyc_req_input',
        type: 'identity.verification_session.requires_input',
        data: {
          object: {
            id: 'vs_kyc_1',
            metadata: {
              account_id: accountId,
              horse_legal_name: 'Lady Ketchikan',
              stake: '5',
            },
            last_error: {
              code: 'document_unverified_other',
              reason: 'The document could not be verified.',
            },
          },
        },
      },
      store,
      sender,
    )
    expect(requiresInput.ok).toBe(true)
    const failed = await store.findAccountById(accountId)
    expect(failed?.kycStatus).toBe('failed')
    expect(failed?.stripeIdentitySessionId).toBe('vs_kyc_1')
    expect(failed?.kycLastErrorCode).toBe('document_unverified_other')
    expect(failed?.kycLastErrorReason).toBe('The document could not be verified.')
    expect(failed?.kycFailureNotifiedAt).not.toBeNull()
    expect(sender.sent).toHaveLength(2)
    expect(sender.sent[0].kind).toBe('founder_kyc_failed')
    expect(sender.sent[0].to).toBe('alex@evolutionstables.nz')
    expect(sender.sent[1].kind).toBe('buyer_kyc_failed')
    expect(sender.sent[1].to).toBe('aroha@example.co.nz')
    expect(sender.sent[1].text).toContain('Evolution Stables has been notified')
    expect(sender.sent[0].to).toBe('alex@evolutionstables.nz')
    expect(sender.sent[0].text).toContain('Aroha Williams')
    expect(sender.sent[0].text).toContain('aroha@example.co.nz')
    expect(sender.sent[0].text).toContain('Lady Ketchikan')
    expect(sender.sent[0].text).toContain('5%')
    expect(sender.sent[0].text).toContain('vs_kyc_1')
    expect(sender.sent[0].text).toContain('document_unverified_other')
    expect(sender.sent[0].text).toContain('The document could not be verified.')

    await store.recordAccountKycOutcome(accountId, {
      kycStatus: 'pending',
      stripeIdentitySessionId: 'vs_kyc_2',
    })
    const canceled = await recordWebhookEvent(
      {
        id: 'evt_kyc_canceled',
        type: 'identity.verification_session.canceled',
        data: { object: { id: 'vs_kyc_2', metadata: { account_id: accountId } } },
      },
      store,
      sender,
    )
    expect(canceled.ok).toBe(true)
    const reset = await store.findAccountById(accountId)
    expect(reset?.kycStatus).toBe('unverified')
    expect(reset?.stripeIdentitySessionId).toBeNull()
    expect(sender.sent).toHaveLength(2)
  })

  it('writes no sale row and sends zero emails on payment_intent.payment_failed and checkout.session.expired', async () => {
    const { store } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    const declined = await recordWebhookEvent(
      {
        id: 'evt_card_decline',
        type: 'payment_intent.payment_failed',
        data: { object: { id: 'pi_decline_1' } },
      },
      store,
      sender,
    )
    expect(declined.ok).toBe(true)
    expect(store.dump().sales).toHaveLength(0)
    expect(sender.sent).toHaveLength(0)

    const expired = await recordWebhookEvent(
      {
        id: 'evt_checkout_expired',
        type: 'checkout.session.expired',
        data: { object: { id: 'cs_expired_1' } },
      },
      store,
      sender,
    )
    expect(expired.ok).toBe(true)
    expect(store.dump().sales).toHaveLength(0)
    expect(sender.sent).toHaveLength(0)
  })

  it('writes no sale and sends founder_our_fault_failure when the atomic write throws', async () => {
    const { store, dslId, accountId } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    const failingStore = {
      ...store,
      async recordSaleAtomically(): Promise<never> {
        throw new Error('simulated atomic write failure')
      },
    }

    const checkout = await store.reserveCheckoutSession({
      dslId,
      accountId,
      printedName: 'Aroha Williams',
      email: 'aroha@example.co.nz',
      horseLegalName: 'Lady Ketchikan',
      stake: 20,
      amountNzd: 7100,
      executedDate: '2026-10-21',
      pdsMarkdown: '# PDS',
      saMarkdown: '# SA',
      pdsHash: 'a'.repeat(64),
      saHash: 'b'.repeat(64),
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    })
    await store.attachStripeSession(checkout.id, 'cs_partial_fail_1')
    await store.attachExecutedPack({
      checkoutId: checkout.id,
      contractId: 'ES-DSL-2026-900019',
      pdf: Buffer.from('executed pack'),
      pdfHash: 'fake-pack-hash',
    })

    const res = await recordWebhookEvent(
      {
        id: 'evt_partial_fail',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: 'cs_partial_fail_1',
            payment_status: 'paid',
            amount_total: 710_000,
            currency: 'nzd',
            metadata: { checkout_id: checkout.id },
          },
        },
      },
      failingStore,
      sender,
    )

    expect(res.ok).toBe(false)
    // The sale is written inside one transaction, so a failure leaves no row
    // standing and there is no compensating delete to run (H6).
    expect(store.dump().sales).toHaveLength(0)
    expect(sender.sent).toHaveLength(1)
    expect(sender.sent[0].kind).toBe('founder_our_fault_failure')
    expect(sender.sent[0].to).toBe('alex@evolutionstables.nz')
    expect(sender.sent[0].text).toContain('Stage: webhook')
    expect(sender.sent[0].text).toContain('simulated atomic write failure')
  })

  it('sends founder_our_fault_failure (stage: webhook) on missing webhook metadata and writes no sale', async () => {
    const { store } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    const res = await recordWebhookEvent(
      {
        id: 'evt_bad_meta',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: 'cs_missing_meta',
            metadata: {},
          },
        },
      },
      store,
      sender,
    )

    // An unbound session is a typed refusal: no sale, paid_unfulfilled, alert.
    expect(res.ok).toBe(true)
    expect(store.dump().sales).toHaveLength(0)
    expect(sender.sent).toHaveLength(1)
    expect(sender.sent[0].kind).toBe('founder_our_fault_failure')
    expect(sender.sent[0].text).toContain('Stage: webhook')
  })
})

describe('Step 9 — checkout email triggers and buyer-fault silence', () => {
  const fullAcceptance = {
    pdsAccepted: true,
    saAccepted: true,
    declarationsAccepted: [...SA_DECLARATIONS],
    typedSignature: 'Aroha Williams',
  }

  it('sends founder_our_fault_failure (stage: checkout) and writes no sale row when stripe.createCheckoutSession throws', async () => {
    const { store, dslId, accountId } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    const throwingStripe: StripeGateway = {
      async createIdentitySession() {
        throw new Error('not called')
      },
      async retrieveIdentitySession() {
        throw new Error('not called')
      },
      async createCheckoutSession() {
        throw new Error('Stripe API 503 upstream failure')
      },
    }

    const res = await openCheckoutSession(
      {
        dslId,
        accountId,
        stake: 5,
        acceptance: fullAcceptance,
        successUrl: 'https://www.evolutionstables.nz/mystable',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      throwingStripe,
      sender,
    )

    expect(res.ok).toBe(false)
    expect(store.dump().sales).toHaveLength(0)
    expect(sender.sent).toHaveLength(1)
    expect(sender.sent[0].kind).toBe('founder_our_fault_failure')
    expect(sender.sent[0].to).toBe('alex@evolutionstables.nz')
    expect(sender.sent[0].text).toContain('Stage: checkout')
    expect(sender.sent[0].text).toContain('Stripe API 503 upstream failure')
  })

  it('sends zero founder emails when a buyer fails acceptance, KYC, or stake validation in openCheckoutSession', async () => {
    const { store, dslId, accountId } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    const noopStripe: StripeGateway = {
      async createIdentitySession() {
        throw new Error('not called')
      },
      async retrieveIdentitySession() {
        throw new Error('not called')
      },
      async createCheckoutSession() {
        throw new Error('not called')
      },
    }

    // 1. Unaccepted documents
    const unaccepted = await openCheckoutSession(
      {
        dslId,
        accountId,
        stake: 5,
        acceptance: {
          pdsAccepted: false,
          saAccepted: true,
          declarationsAccepted: [...SA_DECLARATIONS],
          typedSignature: 'Aroha Williams',
        },
        successUrl: 'https://www.evolutionstables.nz/mystable',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      noopStripe,
      sender,
    )
    expect(unaccepted.ok).toBe(false)

    // 2. Invalid stake step
    const badStake = await openCheckoutSession(
      {
        dslId,
        accountId,
        stake: 3.3,
        acceptance: fullAcceptance,
        successUrl: 'https://www.evolutionstables.nz/mystable',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      noopStripe,
      sender,
    )
    expect(badStake.ok).toBe(false)

    // 3. Unverified KYC
    await store.updateAccountKycStatus(accountId, 'pending')
    const unverified = await openCheckoutSession(
      {
        dslId,
        accountId,
        stake: 5,
        acceptance: fullAcceptance,
        successUrl: 'https://www.evolutionstables.nz/mystable',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      noopStripe,
      sender,
    )
    expect(unverified.ok).toBe(false)

    expect(sender.sent).toHaveLength(0)
  })
})

describe('Step 9 — replay outbox re-sends confirmation on send failure', () => {
  it('re-sends buyer_sale_written on idempotent replay when confirmation_email is pending', async () => {
    const { store, dslId, accountId } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    const checkout = await store.reserveCheckoutSession({
      dslId,
      accountId,
      printedName: 'Aroha Williams',
      email: 'aroha@example.co.nz',
      horseLegalName: 'Lady Ketchikan',
      stake: 20,
      amountNzd: 7100,
      executedDate: '2026-10-21',
      pdsMarkdown: '# PDS',
      saMarkdown: '# SA',
      pdsHash: 'a'.repeat(64),
      saHash: 'b'.repeat(64),
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    })
    await store.attachStripeSession(checkout.id, 'cs_replay_retry_1')
    await store.attachExecutedPack({
      checkoutId: checkout.id,
      contractId: 'ES-DSL-2026-900020',
      pdf: Buffer.from('executed pack'),
      pdfHash: 'fake-pack-hash',
    })

    const event = {
      id: 'evt_replay_retry',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_replay_retry_1',
          payment_status: 'paid',
          amount_total: 710_000,
          currency: 'nzd',
          metadata: { checkout_id: checkout.id, stripe_identity_id: 'vs_retry_1' },
        },
      },
    }

    // First, create the sale directly (simulating a sale that was written)
    const saleResult = await store.recordSaleAtomically({
      checkoutId: checkout.id,
      stripeSessionId: 'cs_replay_retry_1',
      stripeAmountTotalCents: 710_000,
      stripeCurrency: 'nzd',
      stripeIdentityId: 'vs_retry_1',
    })
    expect(saleResult.outcome).toBe('sale_written')
    const saleId = saleResult.sale!.id

    // Create a pending confirmation_email followup (simulating the webhook created the 
    // sale and followup but the email send failed before markSaleFollowupSent was called)
    await store.__testCreatePendingFollowup(saleId, 'confirmation_email')

    // Verify the followup is pending
    let followup = await store.getSaleFollowup(saleId, 'confirmation_email')
    expect(followup).not.toBeNull()
    expect(followup!.status).toBe('pending')

    // Now replay the webhook event - this should trigger the idempotent_replay path
    // and re-send the confirmation email since it's still pending
    const replay = await recordWebhookEvent(event, store, sender)
    expect(replay.ok).toBe(true)
    if (replay.ok && replay.value.action === 'sale_written') {
      expect(replay.value.idempotentReplay).toBe(true)
    }

    // The buyer_sale_written email should have been sent on replay
    expect(sender.sent.filter((e) => e.kind === 'buyer_sale_written')).toHaveLength(1)
    expect(sender.sent[0].to).toBe('aroha@example.co.nz')
    expect(sender.sent[0].text).toContain('20%')
    expect(sender.sent[0].text).toContain('$7100 NZD')

    // The followup should now be marked sent
    followup = await store.getSaleFollowup(saleId, 'confirmation_email')
    expect(followup!.status).toBe('sent')
    expect(followup!.resendMessageId).toBeDefined()
  })

  it('marks confirmation_email sent on initial sale_written and does not duplicate on replay', async () => {
    const { store, dslId, accountId } = await seedStore()
    const sender = createInMemoryEmailSender('alex@evolutionstables.nz')

    const checkout = await store.reserveCheckoutSession({
      dslId,
      accountId,
      printedName: 'Aroha Williams',
      email: 'aroha@example.co.nz',
      horseLegalName: 'Lady Ketchikan',
      stake: 20,
      amountNzd: 7100,
      executedDate: '2026-10-21',
      pdsMarkdown: '# PDS',
      saMarkdown: '# SA',
      pdsHash: 'a'.repeat(64),
      saHash: 'b'.repeat(64),
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    })
    await store.attachStripeSession(checkout.id, 'cs_initial_outbox_1')
    await store.attachExecutedPack({
      checkoutId: checkout.id,
      contractId: 'ES-DSL-2026-900021',
      pdf: Buffer.from('executed pack'),
      pdfHash: 'c'.repeat(64),
    })

    const event = {
      id: 'evt_initial_outbox_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_initial_outbox_1',
          payment_status: 'paid',
          amount_total: 710_000,
          currency: 'nzd',
          metadata: { checkout_id: checkout.id, stripe_identity_id: 'vs_init_1' },
        },
      },
    }

    const first = await recordWebhookEvent(event, store, sender)
    expect(first.ok).toBe(true)
    if (!first.ok || first.value.action !== 'sale_written') {
      throw new Error('expected sale_written')
    }
    const saleId = first.value.sale.id
    const followup = await store.getSaleFollowup(saleId, 'confirmation_email')
    expect(followup?.status).toBe('sent')
    expect(followup?.resendMessageId).toBe('memory-1')

    const replay = await recordWebhookEvent(event, store, sender)
    expect(replay.ok).toBe(true)
    expect(sender.sent.filter((e) => e.kind === 'buyer_sale_written')).toHaveLength(1)
  })
})
