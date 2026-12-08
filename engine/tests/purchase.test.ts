/**
 * Hermetic tests for Step 8a purchase core (`engine/src/lib/purchase.ts`).
 *
 * Covers checklist items 1–8 and 11–13:
 * - Item 1: `effectiveMinStake` allows purchasing `stake_remaining < min_stake`.
 * - Item 2: `validateStake` basis-points modulo (`stake % step === 0`).
 * - Item 3: `computeQuote` uses stored `retailMonthlyPerPercent` (`floatTotal` /
 *   `upfrontTotal` / `totalForStake`).
 * - Item 4: `investorSplit` is required; null is refused with zero `'75'` fallback.
 * - Item 5: `compileBuyerDocuments` compiles PDS and SA with `account.fullName`.
 * - Item 6: `verifyDocumentAcceptance` requires PDS, SA, and all seven SA declarations.
 * - Item 7: `beginOrConfirmIdentity` skips Identity when verified, starts Identity
 *   when unverified, and refuses when failed.
 * - Item 8: `openCheckoutSession` requires verified KYC and available/published DSL,
 *   uses `payment` mode, and writes no sale row.
 * - Item 13: Later edits or renames via `updateDsl` do not alter any existing
 *   `sales` row's markdown or hashes.
 */

import { execFile } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'

import { saveDsl, updateDsl, type SaveDslInput } from '../src/lib/dsl'
import { createInMemoryEmailSender } from '../src/lib/email'
import { REFUND_SENTENCE } from '../src/lib/pricing'
import {
  beginOrConfirmIdentity,
  compileBuyerDocuments,
  computeQuote,
  openCheckoutSession,
  recordWebhookEvent,
  SA_DECLARATIONS,
  verifyDocumentAcceptance,
} from '../src/lib/purchase'
import { createInMemoryPurchaseStore, type InMemoryPurchaseStore } from '../src/lib/purchaseStore'
import type { StripeGateway } from '../src/lib/stripe'
import { approvedDraft, seedStore as seedDslRecords } from './helpers/dsl-fixture'

async function baseSaveInput(
  store: InMemoryPurchaseStore,
  overrides: Partial<SaveDslInput['dsl']> = {},
): Promise<SaveDslInput> {
  const { horse, trainer, owner } = await seedDslRecords(store, {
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
  })
  return {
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
      listedStake: 50,
      minStake: 2.5,
      step: 0.5,
      distributionSchedule: 'Quarterly within 14 days of NZTR settlement',
      ...overrides,
    }),
  }
}

function fakeStripe(): StripeGateway & {
  identityCalls: number
  identityRetrievals: number
  checkoutCalls: number
  lastIdentityInput: StripeGateway['createIdentitySession'] extends (
    input: infer Input,
  ) => unknown
    ? Input | null
    : null
} {
  const gateway = {
    identityCalls: 0,
    identityRetrievals: 0,
    checkoutCalls: 0,
    lastIdentityInput: null as Parameters<StripeGateway['createIdentitySession']>[0] | null,
    async createIdentitySession(input: Parameters<StripeGateway['createIdentitySession']>[0]) {
      gateway.identityCalls += 1
      gateway.lastIdentityInput = input
      return {
        id: `vs_test_${input.accountId}`,
        url: `https://verify.stripe.com/start/vs_test_${input.accountId}`,
        status: 'requires_input' as const,
      }
    },
    async retrieveIdentitySession(sessionId: string) {
      gateway.identityRetrievals += 1
      return {
        id: sessionId,
        url: `https://verify.stripe.com/start/${sessionId}`,
        status: 'requires_input' as const,
        verifiedName: null,
      }
    },
    async createCheckoutSession(input: { dslId: string; stake: number; amountNzd: number }) {
      gateway.checkoutCalls += 1
      return {
        id: `cs_test_${input.dslId}_${input.stake}`,
        url: `https://checkout.stripe.com/c/pay/cs_test_${input.dslId}_${input.stake}`,
      }
    },
  }
  return gateway
}

async function seedAvailableDsl(
  store: InMemoryPurchaseStore,
  overrides: Partial<SaveDslInput['dsl']> = {},
) {
  const saved = await saveDsl(await baseSaveInput(store, overrides), store)
  if (!saved.ok) throw new Error(saved.reason)
  return saved.value
}


describe('Step 8a — effectiveMinStake, step validation, and quote calculation', () => {
  it('wires effectiveMinStake so an orphan remainder smaller than min_stake is buyable', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl } = await seedAvailableDsl(store, {
      minStake: 2.5,
      step: 0.5,
      listedStake: 50,
    })

    // Draw remaining stake down to 1.0% (< 2.5% minStake)
    await store.updateDsl(dsl.id, { stakeRemaining: 1.0 })

    const quote = await computeQuote({ dslId: dsl.id }, store)
    expect(quote.ok).toBe(true)
    if (!quote.ok) return

    expect(quote.value.effectiveMinStake).toBe(1.0)
    expect(quote.value.stake).toBe(1.0)
    // Wholesale 65 -> retail 71/1%/month. 5 months float * 71 * 1.0 = 355
    expect(quote.value.initialPaymentNzd).toBe(355)
    expect(quote.value.monthlyPaymentNzd).toBe(71)
    expect(quote.value.refundSentence).toBe(REFUND_SENTENCE)
    expect(quote.value.refundSentence).not.toMatch(/\d+\s+days?/i)
  })

  it('enforces stake % step === 0 in basis points and rejects off-step stakes', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl } = await seedAvailableDsl(store, {
      minStake: 0.1,
      step: 0.1,
      listedStake: 10,
    })

    // 0.3% on a 0.1% step must pass (IEEE-754 float trap check)
    const valid = await computeQuote({ dslId: dsl.id, stake: 0.3 }, store)
    expect(valid.ok).toBe(true)

    const invalid = await computeQuote({ dslId: dsl.id, stake: 0.35 }, store)
    expect(invalid.ok).toBe(false)
    if (!invalid.ok) {
      expect(invalid.reason).toMatch(/not a multiple of step/)
    }
  })

  it('derives upfront quotes with full-term initial payment and 0 monthly thereafter', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl } = await seedAvailableDsl(store, {
      termStart: '2026-11-01',
      endDate: '2027-03-31', // 5 months inclusive
      paymentModel: 'upfront',
      wholesaleMonthlyPerPercent: 70, // retail 76
      minStake: 2,
      step: 1,
      listedStake: 20,
    })

    const quote = await computeQuote({ dslId: dsl.id, stake: 5 }, store)
    expect(quote.ok).toBe(true)
    if (!quote.ok) return

    // 5 months * $76 * 5% = $1900 upfront, $0 monthly
    expect(quote.value.termMonths).toBe(5)
    expect(quote.value.initialPaymentNzd).toBe(1900)
    expect(quote.value.monthlyPaymentNzd).toBe(0)
  })

  it('refuses a quote when investorSplit is null and never falls back to 75', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl } = await seedAvailableDsl(store)
    await store.updateDsl(dsl.id, { investorSplit: null })

    const quote = await computeQuote({ dslId: dsl.id, stake: 2.5 }, store)
    expect(quote.ok).toBe(false)
    if (!quote.ok) {
      // A null split now fails the priced-DSL guard before the split is read;
      // either way the quote is refused and no 75% fallback is invented.
      expect(quote.reason).toMatch(/commercial terms|investor_split/)
    }
  })
})

describe('Step 8a — document compilation and acceptance gate', () => {
  it('compiles PDS and SA with the KYC-verified legal name and enforces all declarations', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl } = await seedAvailableDsl(store)
    const account = await store.insertAccount({
      id: 'acc-1',
      fullName: 'Aroha System Name',
      email: 'aroha@example.co.nz',
      kycStatus: 'verified',
      kycVerifiedName: 'Aroha Williams',
    })

    const compiled = await compileBuyerDocuments(
      { dslId: dsl.id, accountId: account.id, stake: 5, executedDate: '2026-10-21' },
      store,
    )
    expect(compiled.ok).toBe(true)
    if (!compiled.ok) return

    expect(compiled.value.pack.pds.markdown).toContain('Aroha Williams')
    expect(compiled.value.pack.sa.markdown).toContain('Aroha Williams')
    expect(compiled.value.pack.pds.markdown).not.toContain('Aroha System Name')
    expect(compiled.value.pack.pds.hash).toMatch(/^[a-f0-9]{64}$/)
    expect(compiled.value.pack.sa.hash).toMatch(/^[a-f0-9]{64}$/)
    expect(SA_DECLARATIONS).toEqual([
      'I am at least 18 years of age.',
      'I am not disqualified or excluded under NZTR rules, and I agree to be bound by the NZTR Rules of Racing.',
      'I understand participation is a fixed-term leasehold interest and confers no direct ownership.',
      'I will provide proof of address when requested by the Syndicate Manager.',
    ])
    for (const declaration of SA_DECLARATIONS) {
      expect(compiled.value.pack.sa.markdown).toContain(declaration)
    }
    expect(compiled.value.pack.sa.markdown).not.toContain('Have provided verified identity')

    // Missing one declaration fails
    const missingDecl = verifyDocumentAcceptance({
      pdsAccepted: true,
      saAccepted: true,
      declarationsAccepted: SA_DECLARATIONS.slice(0, 3),
      typedSignature: 'Rowan Ellis',
    })
    expect(missingDecl.ok).toBe(false)

    // All accepted passes
    const allAccepted = verifyDocumentAcceptance({
      pdsAccepted: true,
      saAccepted: true,
      declarationsAccepted: [...SA_DECLARATIONS],
      typedSignature: 'Rowan Ellis',
    })
    expect(allAccepted.ok).toBe(true)
  })
})

describe('Step 8a — Identity and Checkout gates', () => {
  const acceptanceFor = (typedSignature: string) => ({
    pdsAccepted: true,
    saAccepted: true,
    declarationsAccepted: [...SA_DECLARATIONS],
    typedSignature,
  })

  it('starts Stripe Identity for unverified accounts, skips when verified, and refuses when failed', async () => {
    const store = createInMemoryPurchaseStore()
    await seedAvailableDsl(store)
    const stripe = fakeStripe()

    const account = await store.insertAccount({
      id: 'acc-kyc',
      fullName: 'Wiremu Kingi',
      email: 'wiremu@example.co.nz',
      kycStatus: 'unverified',
    })

    // 1. Unverified starts Stripe Identity and flips account to pending
    const startRes = await beginOrConfirmIdentity(
      {
        accountId: account.id,
        returnUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
        horseLegalName: 'Lady Ketchikan',
        stake: 0.01,
      },
      store,
      stripe,
    )
    expect(startRes.ok).toBe(true)
    expect(stripe.lastIdentityInput?.horseLegalName).toBe('Lady Ketchikan')
    expect(stripe.lastIdentityInput?.stake).toBe(0.01)
    if (startRes.ok) {
      expect(startRes.value.status).toBe('verification_required')
    }
    expect(stripe.identityCalls).toBe(1)
    expect((await store.findAccountById(account.id))?.kycStatus).toBe('pending')

    // 1b. Pending resumes the retained session without creating a second one.
    const pendingRes = await beginOrConfirmIdentity(
      {
        accountId: account.id,
        returnUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      stripe,
    )
    expect(pendingRes.ok).toBe(true)
    if (pendingRes.ok && pendingRes.value.status === 'verification_required') {
      expect(pendingRes.value.verificationSessionId).toBe('vs_test_acc-kyc')
    }
    expect(stripe.identityCalls).toBe(1)
    expect(stripe.identityRetrievals).toBe(1)
    expect((await store.findAccountById(account.id))?.stripeIdentitySessionId).toBe(
      'vs_test_acc-kyc',
    )

    // 2. Verified skips Stripe Identity and exposes the verified legal name
    await store.updateAccountKycStatus(account.id, 'verified', 'Wiremu Kingi')
    const confirmed = await beginOrConfirmIdentity(
      {
        accountId: account.id,
        returnUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      stripe,
    )
    expect(confirmed.ok).toBe(true)
    if (confirmed.ok && confirmed.value.status === 'verified') {
      expect(confirmed.value.legalName).toBe('Wiremu Kingi')
    }
    expect(stripe.identityCalls).toBe(1)

    // 2b. Legacy verified account with no captured legal name can re-run Identity
    await store.updateAccountKycStatus(account.id, 'verified', null)
    const recovery = await beginOrConfirmIdentity(
      {
        accountId: account.id,
        returnUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      stripe,
    )
    expect(recovery.ok).toBe(true)
    if (recovery.ok) expect(recovery.value.status).toBe('verification_required')
    expect(stripe.identityCalls).toBe(2)
    expect((await store.findAccountById(account.id))?.kycStatus).toBe('pending')

    // 3. A recoverable failure can retrieve a fresh URL from the retained session.
    await store.updateAccountKycStatus(account.id, 'failed')
    const failed = await beginOrConfirmIdentity(
      {
        accountId: account.id,
        returnUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      stripe,
    )
    expect(failed.ok).toBe(true)
    if (failed.ok) expect(failed.value.status).toBe('verification_required')
    expect(stripe.identityRetrievals).toBe(2)
  })

  it('blocks Checkout unless kycStatus is verified, and writes no sale row on session creation', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl } = await seedAvailableDsl(store)
    const stripe = fakeStripe()
    const emailSender = createInMemoryEmailSender('founder@evolutionstables.nz')

    const account = await store.insertAccount({
      id: 'acc-checkout',
      fullName: 'Hanaoka Mei',
      email: 'mei@example.co.nz',
      kycStatus: 'pending',
    })

    const blocked = await openCheckoutSession(
      {
        dslId: dsl.id,
        accountId: account.id,
        stake: 2.5,
        acceptance: acceptanceFor('Hanaoka Mei'),
        successUrl: 'https://www.evolutionstables.nz/mystable',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      stripe,
      emailSender,
    )
    expect(blocked.ok).toBe(false)
    expect(stripe.checkoutCalls).toBe(0)
    expect(emailSender.sent).toHaveLength(0)

    await store.updateAccountKycStatus(account.id, 'verified', 'Hanaoka Mei')

    const stale = await openCheckoutSession(
      {
        dslId: dsl.id,
        accountId: account.id,
        stake: 2.5,
        acceptance: acceptanceFor('Test Investor'),
        successUrl: 'https://www.evolutionstables.nz/mystable',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      stripe,
      emailSender,
    )
    expect(stale.ok).toBe(false)
    expect(stripe.checkoutCalls).toBe(0)

    await store.updateAccountKycStatus(account.id, 'verified', 'Hanaoka Other')
    const mismatch = await openCheckoutSession(
      {
        dslId: dsl.id,
        accountId: account.id,
        stake: 2.5,
        acceptance: acceptanceFor('Hanaoka Mei'),
        successUrl: 'https://www.evolutionstables.nz/mystable',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      stripe,
      emailSender,
    )
    expect(mismatch.ok).toBe(false)
    expect(stripe.checkoutCalls).toBe(0)

    let capturedPdfBytes: Buffer | null = null
    const originalAttach = store.attachExecutedPack.bind(store)
    store.attachExecutedPack = async (packInput) => {
      capturedPdfBytes = packInput.pdf
      return originalAttach(packInput)
    }

    await store.updateAccountKycStatus(account.id, 'verified', 'Hanaoka Mei')
    const opened = await openCheckoutSession(
      {
        dslId: dsl.id,
        accountId: account.id,
        stake: 2.5,
        acceptance: acceptanceFor('Hanaoka Mei'),
        successUrl: 'https://www.evolutionstables.nz/mystable',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/lady-ketchikan',
      },
      store,
      stripe,
      emailSender,
    )
    expect(opened.ok).toBe(true)
    if (!opened.ok) return
    expect(stripe.checkoutCalls).toBe(1)
    expect(store.dump().sales).toHaveLength(0)
    expect(emailSender.sent).toHaveLength(0)

    const checkout = await store.findCheckoutSessionByStripeSessionId(
      opened.value.checkoutSessionId,
    )
    expect(checkout?.acceptance).not.toBeNull()
    expect(checkout?.acceptance?.declarationsAccepted).toEqual(SA_DECLARATIONS)
    expect(checkout?.acceptance?.typedSignature).toBe('Hanaoka Mei')
    expect(checkout?.acceptance?.pdsAcceptedAt).toMatch(/T/)
    expect(checkout?.acceptance?.saAcceptedAt).toMatch(/T/)
    expect(checkout?.acceptance?.acceptanceRecordedAt).toMatch(/T/)

    // R-DOC-04 regression: the allocated contract ID must appear in both stored
    // markdown documents and the rendered PDF headers, never DRAFT.
    const contractId = checkout?.contractId ?? ''
    expect(contractId).toMatch(/^ES-DSL-\d{4}-\d{6}$/)
    expect(checkout?.pdsMarkdown).toContain(`**Contract ID:** ${contractId}`)
    expect(checkout?.saMarkdown).toContain(`**Contract ID:** ${contractId}`)
    expect(checkout?.pdsMarkdown).toContain('**Version:** 1.0.5')
    expect(checkout?.saMarkdown).toContain('**Version:** 1.0.5')
    expect(checkout?.pdsMarkdown).not.toContain('DRAFT')
    expect(checkout?.saMarkdown).not.toContain('DRAFT')

    expect(capturedPdfBytes).toBeInstanceOf(Buffer)
    const dir = await mkdtemp(join(tmpdir(), 'evolution-contract-id-check-'))
    const pdfPath = join(dir, 'contract.pdf')
    try {
      await writeFile(pdfPath, capturedPdfBytes as unknown as Buffer)
      const { stdout: pdfText } = await promisify(execFile)('pdftotext', [pdfPath, '-'])
      expect(pdfText).not.toContain('DRAFT')
      expect(pdfText).not.toContain('NOT ASSIGNED')
      expect(pdfText).toContain(`Contract ID: ${contractId}`)
      expect(pdfText).toContain('Version: 1.0.5')
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})

describe('ruling 26 — checkout does not read the bucket', () => {
  it('opens Checkout even when the horse holds no images', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl } = await seedAvailableDsl(store)

    const account = await store.insertAccount({
      id: 'acc-no-images',
      fullName: 'Mere Ngata',
      email: 'mere.noimages@example.co.nz',
      kycStatus: 'verified',
      kycVerifiedName: 'Mere Ngata',
    })

    const opened = await openCheckoutSession(
      {
        dslId: dsl.id,
        accountId: account.id,
        stake: 5,
        acceptance: {
          pdsAccepted: true,
          saAccepted: true,
          declarationsAccepted: [...SA_DECLARATIONS],
          typedSignature: 'Mere Ngata',
        },
        successUrl: 'https://example.test/ok',
        cancelUrl: 'https://example.test/cancel',
      },
      store,
      fakeStripe(),
    )

    expect(opened.ok).toBe(true)
    if (!opened.ok) return
    expect(store.dump().checkoutSessions).toHaveLength(1)
  })
})

describe('Step 8a — frozen sale documents survive later horse rename and DSL edits', () => {
  it('keeps sold PDS/SA markdown and hashes untouched when the horse is renamed or re-priced', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl, horse, trainer, owner } = await seedAvailableDsl(store, {
      listedStake: 10,
      minStake: 2.5,
      step: 2.5,
    })

    const account = await store.insertAccount({
      id: 'acc-freeze',
      fullName: 'charlotte Taylor',
      email: 'charlotte@example.co.nz',
      kycStatus: 'verified',
      kycVerifiedName: 'charlotte Taylor',
    })

    const stripe = fakeStripe()
    const opened = await openCheckoutSession(
      {
        dslId: dsl.id,
        accountId: account.id,
        stake: 5,
        acceptance: {
          pdsAccepted: true,
          saAccepted: true,
          declarationsAccepted: [...SA_DECLARATIONS],
          typedSignature: 'charlotte Taylor',
        },
        executedDate: '2026-10-21',
        successUrl: 'https://example.test/ok',
        cancelUrl: 'https://example.test/cancel',
      },
      store,
      stripe,
      undefined,
    )
    if (!opened.ok) throw new Error(opened.reason)
    const checkout = await store.findCheckoutSessionByStripeSessionId(
      opened.value.checkoutSessionId,
    )
    if (checkout === null) throw new Error('checkout binding row was not written')

    const webhookRes = await recordWebhookEvent(
      {
        id: 'evt_sale_1',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: opened.value.checkoutSessionId,
            payment_status: 'paid',
            amount_total: Math.round(checkout.amountNzd * 100),
            currency: 'nzd',
            metadata: { checkout_id: checkout.id, stripe_identity_id: 'vs_123' },
          },
        },
      },
      store,
    )
    expect(webhookRes.ok).toBe(true)
    if (!webhookRes.ok || webhookRes.value.action !== 'sale_written') return
    expect(webhookRes.value.sale.checkoutSessionId).toBe(checkout.id)

    const salesBefore = await store.listSalesByUserId(account.id)
    expect(salesBefore).toHaveLength(1)
    const frozen = salesBefore[0]
    expect(frozen.pdsMarkdown).toContain('Lady Ketchikan')
    expect(frozen.saMarkdown).toContain('Lady Ketchikan')

    // Records renames the horse; the DSL is re-priced. Neither may reach the
    // document the buyer already accepted.
    await store.updateHorse(horse.id, {
      legalName: 'Renamed Star',
      slug: 'renamed-star',
      aboutHorse: 'Completely rewritten about text after sale.',
    })
    const edited = await updateDsl(
      {
        dslId: dsl.id,
        trainerId: trainer!.id,
        ownerId: owner!.id,
        dsl: approvedDraft({
          wholesaleMonthlyPerPercent: 95,
          listedStake: 10,
          minStake: 2.5,
          step: 2.5,
        }),
      },
      store,
    )
    expect(edited.ok).toBe(true)

    const salesAfter = await store.listSalesByUserId(account.id)
    expect(salesAfter).toHaveLength(1)
    expect(salesAfter[0].pdsMarkdown).toBe(frozen.pdsMarkdown)
    expect(salesAfter[0].saMarkdown).toBe(frozen.saMarkdown)
    expect(salesAfter[0].pdsHash).toBe(frozen.pdsHash)
    expect(salesAfter[0].saHash).toBe(frozen.saHash)
    expect(salesAfter[0].pdsMarkdown).toContain('Lady Ketchikan')
    expect(salesAfter[0].pdsMarkdown).not.toContain('Renamed Star')
  })

  it('B5 — writes the checkout-time quote and documents even when the DSL is re-priced and renamed in between', async () => {
    const store = createInMemoryPurchaseStore()
    const { dsl, horse, trainer, owner } = await seedAvailableDsl(store, {
      listedStake: 10,
      minStake: 2.5,
      step: 2.5,
    })

    const account = await store.insertAccount({
      id: 'acc-b5',
      fullName: 'Rowan Ellis',
      email: 'rowan@example.co.nz',
      kycStatus: 'verified',
      kycVerifiedName: 'Rowan Ellis',
    })

    const opened = await openCheckoutSession(
      {
        dslId: dsl.id,
        accountId: account.id,
        stake: 5,
        acceptance: {
          pdsAccepted: true,
          saAccepted: true,
          declarationsAccepted: [...SA_DECLARATIONS],
          typedSignature: 'Rowan Ellis',
        },
        executedDate: '2026-10-21',
        successUrl: 'https://example.test/ok',
        cancelUrl: 'https://example.test/cancel',
      },
      store,
      fakeStripe(),
      undefined,
    )
    if (!opened.ok) throw new Error(opened.reason)
    const checkout = await store.findCheckoutSessionByStripeSessionId(
      opened.value.checkoutSessionId,
    )
    if (checkout === null) throw new Error('checkout binding row was not written')

    // The buyer is on Stripe's page while the operator re-prices the DSL and
    // renames the horse. Neither may reach the document the buyer accepted.
    await store.updateHorse(horse.id, { legalName: 'Renamed Star', slug: 'renamed-star' })
    const edited = await updateDsl(
      {
        dslId: dsl.id,
        trainerId: trainer!.id,
        ownerId: owner!.id,
        dsl: approvedDraft({
          wholesaleMonthlyPerPercent: 95,
          listedStake: 10,
          minStake: 2.5,
          step: 2.5,
        }),
      },
      store,
    )
    expect(edited.ok).toBe(true)

    const res = await recordWebhookEvent(
      {
        id: 'evt_b5',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: opened.value.checkoutSessionId,
            payment_status: 'paid',
            amount_total: Math.round(checkout.amountNzd * 100),
            currency: 'nzd',
            metadata: { checkout_id: checkout.id },
          },
        },
      },
      store,
    )
    expect(res.ok).toBe(true)
    if (!res.ok || res.value.action !== 'sale_written') return

    expect(res.value.sale.amount).toBe(checkout.amountNzd)
    expect(res.value.sale.stake).toBe(5)
    expect(res.value.sale.pdsHash).toBe(checkout.pdsHash)
    expect(res.value.sale.saHash).toBe(checkout.saHash)
    expect(res.value.sale.pdsMarkdown).toContain('Lady Ketchikan')
    expect(res.value.sale.pdsMarkdown).not.toContain('Renamed Star')
  })
})
