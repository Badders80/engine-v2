/**
 * The purchase domain. PLAN.md step 8 (`PLAN.md:224-239`, `:316`, `:349`).
 *
 * Pure business logic over `PurchaseStore` and `StripeGateway`:
 * - `computeQuote` wires `effectiveMinStake` (`engine/src/lib/pricing.ts:120`)
 *   and `validateStake`, deriving initial and monthly figures from the DSL's
 *   stored `retailMonthlyPerPercent` without recomputing `wholesale * 1.08`
 *   and without any `'75'` split fallback.
 * - `compileBuyerDocuments` compiles the PDS and SA with `account.fullName` and
 *   validates the buyer's acceptance of the PDS, the SA, and the seven mandatory
 *   SA declarations (`PLAN.md:232`).
 * - `beginOrConfirmIdentity` enforces the KYC gate (`PLAN.md:234`).
 * - `openCheckoutSession` creates the hosted Stripe Checkout session in
 *   `payment` mode and writes no sale row (`PLAN.md:222`, `:236`).
 * - `recordWebhookEvent` handles Identity status updates and idempotently
 *   writes the frozen sale row on `checkout.session.completed`, drawing down
 *   `stakeRemaining` and flipping `status` to `'fully_allocated'` at 0 (`PLAN.md:316`).
 */

import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { isListableDsl, type ListableDsl, type PaymentModel } from './dslStore'
import {
  createInMemoryEmailSender,
  sendEngineEmail,
  type EmailSender,
} from './email'
import {
  createContractId,
  renderLegalPdfWithReportLab,
} from './legal/package'
import { compileLegalPack, type LegalPack } from './legal/compile'
import type { LegalCorpus } from './legal/templates'
import {
  effectiveMinStake,
  floatTotal,
  investorReturnPctFrom,
  REFUND_SENTENCE,
  totalForStake,
  upfrontTotal,
  validateStake,
} from './pricing'
import type {
  AccountRow,
  CheckoutSessionRow,
  PurchaseStore,
  SaleRow,
  SaleSubscriptionStatus,
} from './purchaseStore'
import { identityLastError, identityVerifiedName, type StripeGateway, type StripeWebhookEvent } from './stripe'
import { termMonthsBetween } from './term'

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

/**
 * Converts a Pacific/Auckland calendar date (00:00:00 wall-clock time) to UTC
 * Unix seconds, handling NZDT (+13) and NZST (+12) accurately.
 */
export function nzMidnightUnix(year: number, month1To12: number, day: number): number {
  const approxUtc = Date.UTC(year, month1To12 - 1, day, 0, 0, 0)
  const parts = new Intl.DateTimeFormat('en-NZ', {
    timeZone: 'Pacific/Auckland',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  }).formatToParts(new Date(approxUtc))
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  const nzHour = get('hour') === 24 ? 0 : get('hour')
  const nzAsUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    nzHour,
    get('minute'),
    get('second'),
  )
  const offsetMs = nzAsUtc - approxUtc
  return Math.floor((approxUtc - offsetMs) / 1000)
}

export type MonthlyBillingSchedule = {
  billingCycleAnchorUnix: number
  billingStartsAtIso: string
  billingStartsLabel: string
  finalBillLabel: string
  cancelAtUnix: number
  cancelAtIso: string
}

/**
 * Computes the recurring monthly Stripe billing window for a subscription_float
 * lease:
 * - First bill: 1st of the calendar month following join (00:00 NZ time).
 * - Final bill: 1st of the calendar month before lease expiry (covering the
 *   final month in advance; no bill in the expiry month).
 * - Automatic cancellation: 15th of the final billing month (safely after the
 *   final 1st-of-month charge and before the expiry month's 1st).
 */
export function monthlyBillingSchedule(
  executedDate: string,
  endDate: string,
): MonthlyBillingSchedule | null {
  const startMatch = /^(\d{4})-(\d{2})-\d{2}/.exec(executedDate.trim())
  const endMatch = /^(\d{4})-(\d{2})-\d{2}/.exec(endDate.trim())
  if (startMatch === null || endMatch === null) return null

  const joinYear = Number(startMatch[1])
  const joinMonth = Number(startMatch[2])
  const endYear = Number(endMatch[1])
  const endMonth = Number(endMatch[2])

  const startYear = joinMonth === 12 ? joinYear + 1 : joinYear
  const startMonth = (joinMonth % 12) + 1

  const finalBillYear = endMonth === 1 ? endYear - 1 : endYear
  const finalBillMonth = endMonth === 1 ? 12 : endMonth - 1

  const billingCycleAnchorUnix = nzMidnightUnix(startYear, startMonth, 1)
  const cancelAtUnix = nzMidnightUnix(finalBillYear, finalBillMonth, 15)
  if (cancelAtUnix <= billingCycleAnchorUnix) return null

  return {
    billingCycleAnchorUnix,
    billingStartsAtIso: new Date(billingCycleAnchorUnix * 1000).toISOString(),
    billingStartsLabel: `1st ${SHORT_MONTHS[startMonth - 1]} ${startYear}`,
    finalBillLabel: `1st ${SHORT_MONTHS[finalBillMonth - 1]} ${finalBillYear}`,
    cancelAtUnix,
    cancelAtIso: new Date(cancelAtUnix * 1000).toISOString(),
  }
}

export type Result<T> = { ok: true; value: T } | { ok: false; reason: string }

/**
 * How long a Checkout attempt holds its stake.
 *
 * The brief locked a five-minute hold; the founder moved it to ten on
 * 2026-11-07, because Stripe Identity (document photo plus liveness) is the
 * slow step and a hold that lapses mid-verification sends the buyer through
 * the backstop for no reason. Ten minutes covers reading, signing, Identity,
 * and card entry. An abandoned hold ties up stock for at most this plus one
 * cron interval.
 */
export const CHECKOUT_HOLD_SECONDS = 600

/**
 * The canonical SA declarations. Schedule 2 and checkout must use this wording.
 */
export const SA_DECLARATIONS = [
  'I am at least 18 years of age.',
  'I am not disqualified or excluded under NZTR rules, and I agree to be bound by the NZTR Rules of Racing.',
  'I understand participation is a fixed-term leasehold interest and confers no direct ownership.',
  'I will provide proof of address when requested by the Syndicate Manager.',
] as const

export type SaDeclaration = (typeof SA_DECLARATIONS)[number]

export type DocumentAcceptanceInput = {
  pdsAccepted: boolean
  saAccepted: boolean
  declarationsAccepted: readonly string[]
  typedSignature: string
}

function normalizePersonName(value: string | null | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
}

function signatureMatchesAccount(
  typedSignature: string,
  accountFullName: string,
): boolean {
  const typed = normalizePersonName(typedSignature)
  const account = normalizePersonName(accountFullName)
  return typed !== '' && account !== '' && typed === account
}

function verifiedLegalName(account: AccountRow): string | null {
  if (account.kycStatus !== 'verified') return null
  const legalName = (account.kycVerifiedName ?? '').trim().replace(/\s+/g, ' ')
  return legalName === '' ? null : legalName
}

export type PurchaseQuote = {
  dslId: string
  horseLegalName: string
  paymentModel: PaymentModel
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

export function validatePurchaseStake(
  dsl: ListableDsl,
  stake: number,
): Result<{ effectiveMin: number }> {
  if (dsl.status !== 'available' || !dsl.published) {
    return { ok: false, reason: 'this listing is not available for purchase' }
  }
  if (!(dsl.stakeRemaining > 0)) {
    return { ok: false, reason: 'no stake remains on this listing' }
  }

  const effectiveMin = effectiveMinStake(dsl.minStake, dsl.stakeRemaining)

  if (!Number.isFinite(stake) || stake <= 0) {
    return { ok: false, reason: 'stake must be a positive number' }
  }
  if (Math.round(stake * 100) < Math.round(effectiveMin * 100)) {
    return {
      ok: false,
      reason: `stake ${stake}% is below the minimum of ${effectiveMin}%`,
    }
  }
  if (Math.round(stake * 100) > Math.round(dsl.stakeRemaining * 100)) {
    return {
      ok: false,
      reason: `stake ${stake}% exceeds the remaining ${dsl.stakeRemaining}%`,
    }
  }

  try {
    validateStake(stake, dsl.step)
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : 'invalid stake step' }
  }

  return { ok: true, value: { effectiveMin } }
}

export type SaleTimeTerms = {
  termStart: string
  termMonths: number
  paymentModel: PaymentModel
}

/**
 * U21 (ruling 25): the start and the model are a property of the sale, not of
 * the listing. A chunk-3 listing carries an expiry and no start, so at
 * checkout the start becomes the first day of the calendar month the investor
 * buys in, and the model becomes `upfront` when the listing is upfront or five
 * months or less remain. The listing's `term_start` is never written.
 */
export function saleTimeTerms(
  dsl: ListableDsl,
  executedDate: string,
): Result<SaleTimeTerms> {
  const termStart = /^\d{4}-\d{2}-\d{2}$/.test(executedDate)
    ? `${executedDate.slice(0, 7)}-01`
    : null
  if (termStart === null) {
    return { ok: false, reason: 'the execution date must be YYYY-MM-DD' }
  }

  const termMonths = termMonthsBetween(termStart, dsl.endDate)
  if (termMonths === null || termMonths < 1) {
    return { ok: false, reason: 'term dates are invalid' }
  }

  const paymentModel: PaymentModel =
    dsl.paymentModel === 'upfront' || termMonths <= 5
      ? 'upfront'
      : 'subscription_float'

  return { ok: true, value: { termStart, termMonths, paymentModel } }
}

export type PricedPurchase = {
  terms: SaleTimeTerms
  stake: number
  effectiveMinStake: number
  initialPaymentNzd: number
  monthlyPaymentNzd: number
}

/**
 * The one price a purchase pays: the stake guard plus the U21 sale-time start,
 * remaining months and effective model. The database's
 * `record_sale_atomically` derives the same numbers from the bound checkout.
 */
export function pricePurchase(
  dsl: ListableDsl,
  stake: number,
  executedDate: string,
): Result<PricedPurchase> {
  const checked = validatePurchaseStake(dsl, stake)
  if (!checked.ok) return checked

  const terms = saleTimeTerms(dsl, executedDate)
  if (!terms.ok) return terms

  const { termMonths, paymentModel } = terms.value
  const retailRate = dsl.retailMonthlyPerPercent

  return {
    ok: true,
    value: {
      terms: terms.value,
      stake,
      effectiveMinStake: checked.value.effectiveMin,
      initialPaymentNzd:
        paymentModel === 'upfront'
          ? upfrontTotal(termMonths, retailRate, stake)
          : floatTotal(retailRate, stake),
      monthlyPaymentNzd:
        paymentModel === 'upfront' ? 0 : totalForStake(retailRate, stake),
    },
  }
}

export async function computeQuote(
  input: { dslId: string; stake?: number; executedDate?: string },
  store: PurchaseStore,
): Promise<Result<PurchaseQuote>> {
  const dsl = await store.findDslById(input.dslId)
  if (dsl === null) {
    return { ok: false, reason: `DSL ${input.dslId} does not exist` }
  }
  if (!isListableDsl(dsl)) {
    return { ok: false, reason: 'this listing does not have its commercial terms yet' }
  }

  const horse = await store.findHorseById(dsl.horseId)
  if (horse === null) {
    return { ok: false, reason: `horse ${dsl.horseId} does not exist` }
  }

  const split = investorReturnPctFrom(dsl.investorSplit)
  if (split === null) {
    return { ok: false, reason: 'missing required value for dsl.investor_split' }
  }

  // A dated listing quotes from its own start unless the caller supplies the
  // month the buyer is executing in. The sale itself always uses the latter.
  const executedDate =
    input.executedDate ?? dsl.termStart ?? new Date().toISOString().slice(0, 10)

  const effectiveMin = effectiveMinStake(dsl.minStake, dsl.stakeRemaining)
  const chosenStake = input.stake ?? effectiveMin

  const priced = pricePurchase(dsl, chosenStake, executedDate)
  if (!priced.ok) return priced

  return {
    ok: true,
    value: {
      dslId: dsl.id,
      horseLegalName: horse.legalName,
      paymentModel: priced.value.terms.paymentModel,
      stake: chosenStake,
      effectiveMinStake: priced.value.effectiveMinStake,
      maxStake: dsl.stakeRemaining,
      step: dsl.step,
      initialPaymentNzd: priced.value.initialPaymentNzd,
      monthlyPaymentNzd: priced.value.monthlyPaymentNzd,
      termStart: priced.value.terms.termStart,
      endDate: dsl.endDate,
      termMonths: priced.value.terms.termMonths,
      investorSplit: split,
      refundSentence: REFUND_SENTENCE,
    },
  }
}

export function verifyDocumentAcceptance(acceptance: DocumentAcceptanceInput): Result<true> {
  if (!acceptance.pdsAccepted) {
    return { ok: false, reason: 'you must accept the Product Disclosure Statement' }
  }
  if (!acceptance.saAccepted) {
    return { ok: false, reason: 'you must accept the Syndicate Agreement' }
  }
  if (typeof acceptance.typedSignature !== 'string' || acceptance.typedSignature.trim() === '') {
    return { ok: false, reason: 'type your full legal name to sign the Investor Pack' }
  }

  const acceptedSet = new Set(acceptance.declarationsAccepted)
  for (const requiredDeclaration of SA_DECLARATIONS) {
    if (!acceptedSet.has(requiredDeclaration)) {
      return {
        ok: false,
        reason: `missing required declaration: ${requiredDeclaration}`,
      }
    }
  }

  return { ok: true, value: true }
}

export type CompiledBuyerDocuments = {
  account: AccountRow
  quote: PurchaseQuote
  pack: LegalPack
  declarations: readonly string[]
}

export async function compileBuyerDocuments(
  input: {
    dslId: string
    accountId: string
    stake: number
    executedDate?: string
    contractId?: string
  },
  store: PurchaseStore,
  corpus?: LegalCorpus,
): Promise<Result<CompiledBuyerDocuments>> {
  const account = await store.findAccountById(input.accountId)
  if (account === null) {
    return { ok: false, reason: `account ${input.accountId} does not exist` }
  }
  const legalName = verifiedLegalName(account)
  if (account.kycStatus !== 'verified') {
    return { ok: false, reason: 'complete identity verification before compiling documents' }
  }
  if (legalName === null) {
    return {
      ok: false,
      reason: 'identity verification did not return a legal name; contact support before continuing',
    }
  }

  const executedDate = input.executedDate ?? new Date().toISOString().slice(0, 10)

  const quoteResult = await computeQuote(
    { dslId: input.dslId, stake: input.stake, executedDate },
    store,
  )
  if (!quoteResult.ok) return quoteResult

  const dsl = await store.findDslById(input.dslId)
  if (dsl === null) return { ok: false, reason: `DSL ${input.dslId} does not exist` }
  if (!isListableDsl(dsl)) {
    return { ok: false, reason: 'this listing does not have its commercial terms yet' }
  }

  const horse = await store.findHorseById(dsl.horseId)
  if (horse === null) return { ok: false, reason: `horse ${dsl.horseId} does not exist` }

  const trainer =
    dsl.trainerId === null ? null : await store.findPartyById(dsl.trainerId)
  if (trainer === null) return { ok: false, reason: 'horse has no trainer row' }

  if (dsl.ownerId === null) return { ok: false, reason: 'dsl has no owner row' }
  const owner = await store.findPartyById(dsl.ownerId)
  if (owner === null) return { ok: false, reason: 'dsl has no owner row' }

  try {
    const pack = compileLegalPack(
      {
        account: { fullName: legalName },
        contract: input.contractId ? { id: input.contractId } : undefined,
        // The documents print the sale's start and the model actually charged
        // (U21), never the listing's absent start.
        dsl: {
          ...dsl,
          termStart: quoteResult.value.termStart,
          paymentModel: quoteResult.value.paymentModel,
        },
        horse,
        trainer,
        owner,
        sale: { stake: input.stake, executedDate },
      },
      corpus,
    )

    return {
      ok: true,
      value: {
        account,
        quote: quoteResult.value,
        pack,
        declarations: SA_DECLARATIONS,
      },
    }
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : 'failed to compile buyer documents',
    }
  }
}

export type IdentityStepOutcome =
  | { status: 'verified'; legalName: string | null; stripeIdentityId: string | null }
  | { status: 'verification_required'; verificationSessionId: string; verificationUrl: string }

export async function beginOrConfirmIdentity(
  input: {
    accountId: string
    returnUrl: string
    horseLegalName?: string
    stake?: number
  },
  store: PurchaseStore,
  stripe: StripeGateway,
): Promise<Result<IdentityStepOutcome>> {
  const account = await store.findAccountById(input.accountId)
  if (account === null) {
    return { ok: false, reason: `account ${input.accountId} does not exist` }
  }

  if (account.kycStatus === 'verified') {
    const legalName = verifiedLegalName(account)
    if (legalName !== null) {
      return {
        ok: true,
        value: {
          status: 'verified',
          legalName,
          stripeIdentityId: account.stripeIdentitySessionId,
        },
      }
    }
    // Legacy verified accounts may predate verified-name capture. Re-running
    // Identity is the only in-product recovery path; document/checkout gates
    // remain closed until Stripe returns a legal name.
  }

  if (
    (account.kycStatus === 'pending' || account.kycStatus === 'failed') &&
    account.stripeIdentitySessionId !== null
  ) {
    const session = await stripe.retrieveIdentitySession(account.stripeIdentitySessionId)
    if (session.status === 'verified') {
      const verifiedName =
        session.verifiedName === null || session.verifiedName === undefined
          ? null
          : {
              fullName: session.verifiedName,
              preferredName: session.preferredVerifiedName ?? session.verifiedName,
            }
      const updated = await store.recordAccountKycOutcome(account.id, {
        kycStatus: 'verified',
        ...(verifiedName === null
          ? {}
          : {
              kycVerifiedName: verifiedName.preferredName,
              kycIdentityName: verifiedName.fullName,
            }),
        stripeIdentitySessionId: session.id,
        kycLastErrorCode: null,
        kycLastErrorReason: null,
        kycFailureNotifiedAt: null,
      })
      return {
        ok: true,
        value: {
          status: 'verified',
          legalName: verifiedLegalName(updated),
          stripeIdentityId: session.id,
        },
      }
    }
    if (session.status === 'requires_input' || session.status === 'processing') {
      await store.recordAccountKycOutcome(account.id, {
        kycStatus: 'pending',
        stripeIdentitySessionId: session.id,
      })
      return {
        ok: true,
        value: {
          status: 'verification_required',
          verificationSessionId: session.id,
          verificationUrl: session.url,
        },
      }
    }
    // A cancelled session cannot be resumed. Fall through to a fresh session.
  }

  const session = await stripe.createIdentitySession({
    accountId: account.id,
    email: account.email,
    returnUrl: input.returnUrl,
    horseLegalName: input.horseLegalName,
    stake: input.stake,
  })

  await store.recordAccountKycOutcome(account.id, {
    kycStatus: 'pending',
    stripeIdentitySessionId: session.id,
    kycLastErrorCode: null,
    kycLastErrorReason: null,
    kycFailureNotifiedAt: null,
  })

  return {
    ok: true,
    value: {
      status: 'verification_required',
      verificationSessionId: session.id,
      verificationUrl: session.url,
    },
  }
}

export async function openCheckoutSession(
  input: {
    dslId: string
    accountId: string
    stake: number
    acceptance: DocumentAcceptanceInput
    stripeIdentityId?: string | null
    executedDate?: string
    successUrl: string
    cancelUrl: string
  },
  store: PurchaseStore,
  stripe: StripeGateway,
  emailSender: EmailSender = createInMemoryEmailSender(),
): Promise<Result<{ checkoutSessionId: string; checkoutUrl: string; quote: PurchaseQuote }>> {
  const accepted = verifyDocumentAcceptance(input.acceptance)
  if (!accepted.ok) return accepted

  const account = await store.findAccountById(input.accountId)
  if (account === null) {
    return { ok: false, reason: `account ${input.accountId} does not exist` }
  }
  const legalName = verifiedLegalName(account)
  if (legalName === null) {
    return {
      ok: false,
      reason:
        account.kycStatus !== 'verified'
          ? 'complete identity verification before checkout'
          : 'identity verification did not return a legal name; contact support before checkout',
    }
  }
  if (!signatureMatchesAccount(input.acceptance.typedSignature, legalName)) {
    return {
      ok: false,
      reason: 'your typed signature no longer matches the verified legal name; review and sign again',
    }
  }

  if (account.kycStatus !== 'verified') {
    return {
      ok: false,
      reason: `identity verification is required before checkout (current status: ${account.kycStatus})`,
    }
  }

  // Lazy expiry: a hold that lapsed while nobody called the cron is returned
  // here, before this buyer is refused for stock that is actually free.
  await store.expireCheckoutSessions()

  const executedDate = input.executedDate ?? new Date().toISOString().slice(0, 10)

  const quoteResult = await computeQuote(
    { dslId: input.dslId, stake: input.stake, executedDate },
    store,
  )
  if (!quoteResult.ok) return quoteResult

  // Ruling 26: images never block. The checkout does not read the bucket.
  // B5 + R-DOC-04: allocate the durable contract id first, then compile and
  // freeze the exact PDS and SA with that contract id before Stripe is called.
  let contractId: string
  try {
    contractId = await allocateContractId(store)
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'failed to allocate contract id'
    await sendEngineEmail(
      { kind: 'founder_our_fault_failure', stage: 'checkout', reason },
      emailSender,
    )
    return { ok: false, reason }
  }

  const compiled = await compileBuyerDocuments(
    {
      dslId: input.dslId,
      accountId: account.id,
      stake: quoteResult.value.stake,
      executedDate,
      contractId,
    },
    store,
  )
  if (!compiled.ok) return compiled

  let checkout: CheckoutSessionRow
  try {
    checkout = await store.reserveCheckoutSession({
      dslId: input.dslId,
      accountId: account.id,
      printedName: legalName,
      email: account.email,
      horseLegalName: quoteResult.value.horseLegalName,
      stake: quoteResult.value.stake,
      amountNzd: quoteResult.value.initialPaymentNzd,
      executedDate,
      pdsMarkdown: compiled.value.pack.pds.markdown,
      saMarkdown: compiled.value.pack.sa.markdown,
      pdsHash: compiled.value.pack.pds.hash,
      saHash: compiled.value.pack.sa.hash,
      expiresAt: new Date(Date.now() + CHECKOUT_HOLD_SECONDS * 1000).toISOString(),
    })
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'failed to bind the checkout documents'
    await sendEngineEmail(
      { kind: 'founder_our_fault_failure', stage: 'checkout', reason },
      emailSender,
    )
    return { ok: false, reason }
  }

  try {
    checkout = await store.recordCheckoutAcceptance(checkout.id, {
      declarationsAccepted: input.acceptance.declarationsAccepted,
      typedSignature: input.acceptance.typedSignature,
    })
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'failed to record Investor Pack acceptance'
    await store.releaseCheckoutSession(checkout.id)
    await sendEngineEmail(
      { kind: 'founder_our_fault_failure', stage: 'checkout', reason },
      emailSender,
    )
    return { ok: false, reason }
  }

  // Sprint 02: render the executed Investor Pack from the frozen, accepted
  // documents carrying `contractId`. The pack bytes freeze with the checkout
  // row BEFORE money moves, and `record_sale_atomically` re-hashes them inside
  // the sale transaction — a sale without its exact pack is unrepresentable.
  const executedDir = await mkdtemp(join(tmpdir(), 'evolution-executed-pack-'))
  const executedPdf = join(executedDir, 'contract.pdf')
  try {
    await renderLegalPdfWithReportLab({
      outputPath: executedPdf,
      contractId,
      documentStatus: 'executed',
      legalPackVersion: compiled.value.pack.version,
      investorName: legalName,
      horseName: quoteResult.value.horseLegalName,
      executedDate: checkout.executedDate,
      createdAt: new Date().toISOString(),
      pdsMarkdown: compiled.value.pack.pds.markdown,
      saMarkdown: compiled.value.pack.sa.markdown,
    })

    const pdfBytes = await readFile(executedPdf)
    const executedPackPdfHash = createHash('sha256').update(pdfBytes).digest('hex')

    checkout = await store.attachExecutedPack({
      checkoutId: checkout.id,
      contractId,
      pdf: pdfBytes,
      pdfHash: executedPackPdfHash,
    })
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'failed to compile the executed Investor Pack'
    await store.releaseCheckoutSession(checkout.id)
    await sendEngineEmail(
      { kind: 'founder_our_fault_failure', stage: 'checkout', reason },
      emailSender,
    )
    return { ok: false, reason }
  } finally {
    await rm(executedDir, { recursive: true, force: true })
  }

  let session: { id: string; url: string }
  try {
    const schedule =
      quoteResult.value.paymentModel === 'subscription_float'
        ? monthlyBillingSchedule(executedDate, quoteResult.value.endDate)
        : null
    session = await stripe.createCheckoutSession({
      dslId: input.dslId,
      accountId: account.id,
      checkoutId: checkout.id,
      horseLegalName: quoteResult.value.horseLegalName,
      stake: quoteResult.value.stake,
      amountNzd: quoteResult.value.initialPaymentNzd,
      executedDate,
      stripeIdentityId: input.stripeIdentityId ?? account.stripeIdentitySessionId ?? null,
      successUrl: input.successUrl,
      cancelUrl: input.cancelUrl,
      customerEmail: account.email,
      paymentModel: quoteResult.value.paymentModel,
      monthlyAmountNzd: quoteResult.value.monthlyPaymentNzd,
      billingStartsLabel: schedule?.billingStartsLabel,
      finalBillingLabel: schedule?.finalBillLabel,
    })
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'failed to create Stripe Checkout session'
    await store.releaseCheckoutSession(checkout.id)
    await sendEngineEmail(
      {
        kind: 'founder_our_fault_failure',
        stage: 'checkout',
        reason,
      },
      emailSender,
    )
    return { ok: false, reason }
  }

  try {
    await store.attachStripeSession(checkout.id, session.id)
  } catch (error) {
    // Not fatal: the session metadata carries `checkout_id`, so the webhook can
    // still find the binding. Tell the founder rather than lose the link.
    await sendEngineEmail(
      {
        kind: 'founder_our_fault_failure',
        stage: 'checkout',
        reason: `checkout ${checkout.id} could not record stripe session ${session.id}: ${
          error instanceof Error ? error.message : 'unknown error'
        }`,
      },
      emailSender,
    )
  }

  return {
    ok: true,
    value: {
      checkoutSessionId: session.id,
      checkoutUrl: session.url,
      quote: quoteResult.value,
    },
  }
}

export type WebhookResult =
  | { action: 'sale_written'; sale: SaleRow; idempotentReplay: boolean; emailWarnings?: string[] }
  | { action: 'kyc_updated'; accountId: string; kycStatus: AccountRow['kycStatus'] }
  | { action: 'subscription_updated'; stripeSubscriptionId: string; status: SaleSubscriptionStatus }
  | { action: 'refused'; reason: string; eventType: string }
  | { action: 'ignored'; eventType: string }

function metadataString(metadata: Record<string, unknown>, key: string): string {
  const raw = metadata[key]
  return typeof raw === 'string' ? raw.trim() : ''
}

function mapStripeSubscriptionStatus(raw: string): SaleSubscriptionStatus {
  if (raw === 'active' || raw === 'trialing') return 'active'
  if (raw === 'past_due' || raw === 'unpaid') return 'past_due'
  if (raw === 'canceled') return 'canceled'
  return 'pending'
}

export async function recordWebhookEvent(
  event: StripeWebhookEvent,
  store: PurchaseStore,
  emailSender: EmailSender = createInMemoryEmailSender(),
  stripeGateway?: Pick<
    StripeGateway,
    'retrieveIdentitySession' | 'retrievePaymentIntentPaymentMethod' | 'createMonthlySubscription'
  >,
): Promise<Result<WebhookResult>> {
  async function failWebhook(reason: string): Promise<Result<WebhookResult>> {
    await sendEngineEmail(
      {
        kind: 'founder_our_fault_failure',
        stage: 'webhook',
        reason,
      },
      emailSender,
    )
    return { ok: false, reason }
  }

  const obj = event.data.object ?? {}
  const metadata =
    typeof obj.metadata === 'object' && obj.metadata !== null
      ? (obj.metadata as Record<string, unknown>)
      : {}

  if (event.type === 'identity.verification_session.verified') {
    const accountId = metadataString(metadata, 'account_id')
    if (accountId === '') {
      return failWebhook('identity event is missing metadata.account_id')
    }
    try {
      let verifiedName = identityVerifiedName(obj)
      const sessionId = typeof obj.id === 'string' ? obj.id.trim() : ''
      if (verifiedName === null && sessionId !== '' && stripeGateway !== undefined) {
        try {
          const retrieved = await stripeGateway.retrieveIdentitySession(sessionId)
          verifiedName =
            retrieved.verifiedName === null || retrieved.verifiedName === undefined
              ? null
              : {
                  fullName: retrieved.verifiedName,
                  preferredName:
                    retrieved.preferredVerifiedName ?? retrieved.verifiedName,
                }
        } catch (error) {
          return failWebhook(
            error instanceof Error ? error.message : 'failed to retrieve verified identity name',
          )
        }
      }
      const updated = await store.recordAccountKycOutcome(accountId, {
        kycStatus: 'verified',
        ...(verifiedName === null
          ? {}
          : {
              kycVerifiedName: verifiedName.preferredName,
              kycIdentityName: verifiedName.fullName,
            }),
        ...(sessionId === '' ? {} : { stripeIdentitySessionId: sessionId }),
        kycLastErrorCode: null,
        kycLastErrorReason: null,
        kycFailureNotifiedAt: null,
      })
      return {
        ok: true,
        value: { action: 'kyc_updated', accountId: updated.id, kycStatus: updated.kycStatus },
      }
    } catch (error) {
      return failWebhook(
        error instanceof Error ? error.message : 'failed to update verified KYC status',
      )
    }
  }

  if (event.type === 'identity.verification_session.processing') {
    const accountId = metadataString(metadata, 'account_id')
    if (accountId === '') {
      return failWebhook('identity event is missing metadata.account_id')
    }
    const sessionId = typeof obj.id === 'string' ? obj.id.trim() : ''
    try {
      const updated = await store.recordAccountKycOutcome(accountId, {
        kycStatus: 'pending',
        ...(sessionId === '' ? {} : { stripeIdentitySessionId: sessionId }),
      })
      return {
        ok: true,
        value: { action: 'kyc_updated', accountId: updated.id, kycStatus: updated.kycStatus },
      }
    } catch (error) {
      return failWebhook(
        error instanceof Error ? error.message : 'failed to update processing KYC status',
      )
    }
  }

  if (event.type === 'identity.verification_session.canceled') {
    const accountId = metadataString(metadata, 'account_id')
    if (accountId === '') {
      return failWebhook('identity event is missing metadata.account_id')
    }
    try {
      const updated = await store.recordAccountKycOutcome(accountId, {
        kycStatus: 'unverified',
        stripeIdentitySessionId: null,
        kycLastErrorCode: null,
        kycLastErrorReason: null,
        kycFailureNotifiedAt: null,
      })
      return {
        ok: true,
        value: { action: 'kyc_updated', accountId: updated.id, kycStatus: updated.kycStatus },
      }
    } catch (error) {
      return failWebhook(
        error instanceof Error ? error.message : 'failed to reset canceled KYC status',
      )
    }
  }

  if (event.type === 'identity.verification_session.requires_input') {
    const accountId = metadataString(metadata, 'account_id')
    if (accountId === '') {
      return failWebhook('identity event is missing metadata.account_id')
    }
    const sessionId = typeof obj.id === 'string' ? obj.id.trim() : ''
    const lastError = identityLastError(obj)
    let updated: AccountRow
    try {
      updated = await store.recordAccountKycOutcome(accountId, {
        kycStatus: 'failed',
        ...(sessionId === '' ? {} : { stripeIdentitySessionId: sessionId }),
        kycLastErrorCode: lastError?.code ?? null,
        kycLastErrorReason: lastError?.reason ?? null,
        kycFailureNotifiedAt: null,
      })
    } catch (error) {
      return failWebhook(
        error instanceof Error ? error.message : 'failed to update failed KYC status',
      )
    }

    if (updated.kycFailureNotifiedAt === null) {
      try {
        await sendEngineEmail(
          {
            kind: 'founder_kyc_failed',
            account: updated,
            horseLegalName: metadataString(metadata, 'horse_legal_name'),
            stake: metadataString(metadata, 'stake'),
            identitySessionId: sessionId,
            errorCode: lastError?.code ?? null,
            errorReason: lastError?.reason ?? null,
          },
          emailSender,
        )
        await sendEngineEmail({ kind: 'buyer_kyc_failed', account: updated }, emailSender)
        updated = await store.recordAccountKycOutcome(accountId, {
          kycStatus: 'failed',
          kycFailureNotifiedAt: new Date().toISOString(),
        })
      } catch (error) {
        return failWebhook(
          error instanceof Error ? error.message : 'failed to send KYC failure notifications',
        )
      }
    }

    return {
      ok: true,
      value: { action: 'kyc_updated', accountId: updated.id, kycStatus: updated.kycStatus },
    }
  }

  if (event.type === 'invoice.payment_failed') {
    const subscriptionId = typeof obj.subscription === 'string' ? obj.subscription.trim() : ''
    if (subscriptionId !== '') {
      const updated = await store.updateSaleSubscriptionByStripeId(subscriptionId, {
        status: 'past_due',
        lastError: 'Monthly invoice payment failed in Stripe',
      })
      if (updated !== null) {
        return {
          ok: true,
          value: {
            action: 'subscription_updated',
            stripeSubscriptionId: subscriptionId,
            status: updated.status,
          },
        }
      }
    }
    return { ok: true, value: { action: 'ignored', eventType: event.type } }
  }

  if (
    event.type === 'customer.subscription.updated' ||
    event.type === 'customer.subscription.deleted'
  ) {
    const subscriptionId = typeof obj.id === 'string' ? obj.id.trim() : ''
    if (subscriptionId !== '') {
      const rawStatus = typeof obj.status === 'string' ? obj.status.trim() : ''
      const cancelAt = typeof obj.cancel_at === 'number' ? obj.cancel_at : null
      const endedAt = typeof obj.ended_at === 'number' ? obj.ended_at : null
      const status: SaleSubscriptionStatus =
        event.type === 'customer.subscription.deleted'
          ? cancelAt !== null && endedAt !== null && endedAt >= cancelAt
            ? 'completed'
            : 'canceled'
          : mapStripeSubscriptionStatus(rawStatus)
      const updated = await store.updateSaleSubscriptionByStripeId(subscriptionId, {
        status,
        ...(status === 'active' || status === 'completed' ? { lastError: null } : {}),
      })
      if (updated !== null) {
        return {
          ok: true,
          value: {
            action: 'subscription_updated',
            stripeSubscriptionId: subscriptionId,
            status: updated.status,
          },
        }
      }
    }
    return { ok: true, value: { action: 'ignored', eventType: event.type } }
  }

  if (event.type === 'payment_intent.payment_failed' || event.type === 'checkout.session.expired') {
    // Card declines and expired checkouts write no sale and send no founder alert (PLAN.md:236).
    return { ok: true, value: { action: 'ignored', eventType: event.type } }
  }

  if (event.type !== 'checkout.session.completed') {
    return { ok: true, value: { action: 'ignored', eventType: event.type } }
  }

  const stripeSessionId = typeof obj.id === 'string' ? obj.id.trim() : ''
  if (stripeSessionId === '') {
    return failWebhook('checkout.session.completed is missing session id')
  }

  const checkoutId = metadataString(metadata, 'checkout_id')
  const bound =
    checkoutId !== ''
      ? await store.findCheckoutSessionById(checkoutId)
      : await store.findCheckoutSessionByStripeSessionId(stripeSessionId)

  const stripeIdentityIdRaw = metadataString(metadata, 'stripe_identity_id')
  const stripeIdentityId = stripeIdentityIdRaw !== '' ? stripeIdentityIdRaw : null

  const paymentStatus = typeof obj.payment_status === 'string' ? obj.payment_status.trim() : ''
  if (paymentStatus !== 'paid') {
    // No money moved: no sale, no paid_unfulfilled, and the hold stays open.
    const reason = `Stripe reports payment_status '${paymentStatus || 'missing'}'`
    await sendEngineEmail(
      {
        kind: 'founder_our_fault_failure',
        stage: 'webhook',
        reason: `checkout ${bound?.id ?? stripeSessionId} (${stripeSessionId}): ${reason}`,
      },
      emailSender,
    )
    return { ok: true, value: { action: 'refused', reason, eventType: event.type } }
  }

  // H6: one call writes the snapshot and claims the hold, or refuses. Amount
  // and currency are re-validated inside the transaction; nothing here writes
  // a sale row separately, and there is no delete to compensate with.
  let recorded
  try {
    recorded = await store.recordSaleAtomically({
      checkoutId: bound?.id ?? (checkoutId !== '' ? checkoutId : null),
      stripeSessionId,
      stripeAmountTotalCents:
        typeof obj.amount_total === 'number' ? obj.amount_total : Number.NaN,
      stripeCurrency: typeof obj.currency === 'string' ? obj.currency : '',
      stripeIdentityId,
    })
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : 'failed to write the sale atomically'
    return failWebhook(reason)
  }

  if (recorded.outcome === 'paid_unfulfilled') {
    // The database wrote no sale and marked the checkout. The money is real;
    // a human resolves it.
    const reason = recorded.reason ?? 'the sale could not be recorded'
    await sendEngineEmail(
      {
        kind: 'founder_our_fault_failure',
        stage: 'webhook',
        reason: `checkout ${bound?.id ?? stripeSessionId} (${stripeSessionId}): ${reason}`,
      },
      emailSender,
    )
    return { ok: true, value: { action: 'refused', reason, eventType: event.type } }
  }

  const sale = recorded.sale
  if (sale === null) {
    return failWebhook(
      `record_sale_atomically returned ${recorded.outcome} without a sale row`,
    )
  }

  async function ensureMonthlySubscription(
    settledSale: SaleRow,
    settledHorseName: string,
  ): Promise<void> {
    if (settledSale.paymentModelAtSale !== 'subscription_float') return
    if (
      stripeGateway?.retrievePaymentIntentPaymentMethod === undefined ||
      stripeGateway?.createMonthlySubscription === undefined
    ) {
      return
    }
    const existing = await store.getSaleSubscription(settledSale.id)
    if (existing !== null && existing.stripeSubscriptionId !== null && existing.status === 'active') {
      return
    }

    const monthlyAmountNzd =
      settledSale.retailMonthlyPerPercent !== null
        ? totalForStake(settledSale.retailMonthlyPerPercent, settledSale.stake)
        : 0
    const endDate = settledSale.termEnd ?? settledSale.endDate
    const executed = bound?.executedDate ?? settledSale.termStart
    const schedule =
      executed !== null && endDate !== null ? monthlyBillingSchedule(executed, endDate) : null
    if (monthlyAmountNzd <= 0 || schedule === null) return

    const customerId = typeof obj.customer === 'string' ? obj.customer.trim() : ''
    const paymentIntentId =
      typeof obj.payment_intent === 'string' ? obj.payment_intent.trim() : ''
    if (customerId === '' || paymentIntentId === '') {
      const reason = `sale ${settledSale.contractId} missing Stripe customer or payment_intent for recurring monthly billing`
      await store.upsertSaleSubscription({
        saleId: settledSale.id,
        stripeCustomerId: customerId || null,
        stripePaymentMethodId: null,
        stripeSubscriptionId: null,
        monthlyAmountNzd,
        billingStartsAt: schedule.billingStartsAtIso,
        cancelAt: schedule.cancelAtIso,
        status: 'failed',
        lastError: reason,
      })
      await sendEngineEmail(
        { kind: 'founder_our_fault_failure', stage: 'webhook', reason },
        emailSender,
      )
      return
    }

    try {
      const paymentMethodId = await stripeGateway.retrievePaymentIntentPaymentMethod(paymentIntentId)
      if (paymentMethodId === null) {
        throw new Error(`payment_intent ${paymentIntentId} has no attached payment_method`)
      }
      const created = await stripeGateway.createMonthlySubscription({
        saleId: settledSale.id,
        contractId: settledSale.contractId,
        dslId: settledSale.dslId,
        accountId: settledSale.userId,
        horseLegalName: settledHorseName,
        stake: settledSale.stake,
        customerId,
        paymentMethodId,
        monthlyAmountNzd,
        billingCycleAnchorUnix: schedule.billingCycleAnchorUnix,
        cancelAtUnix: schedule.cancelAtUnix,
      })
      await store.upsertSaleSubscription({
        saleId: settledSale.id,
        stripeCustomerId: customerId,
        stripePaymentMethodId: paymentMethodId,
        stripeSubscriptionId: created.id,
        monthlyAmountNzd,
        billingStartsAt: schedule.billingStartsAtIso,
        cancelAt: schedule.cancelAtIso,
        status: mapStripeSubscriptionStatus(created.status),
        lastError: null,
      })
    } catch (error) {
      const reason = `sale ${settledSale.contractId} monthly subscription setup failed: ${
        error instanceof Error ? error.message : 'unknown error'
      }`
      await store.upsertSaleSubscription({
        saleId: settledSale.id,
        stripeCustomerId: customerId,
        stripePaymentMethodId: null,
        stripeSubscriptionId: null,
        monthlyAmountNzd,
        billingStartsAt: schedule.billingStartsAtIso,
        cancelAt: schedule.cancelAtIso,
        status: 'failed',
        lastError: reason,
      })
      await sendEngineEmail(
        { kind: 'founder_our_fault_failure', stage: 'webhook', reason },
        emailSender,
      )
    }
  }

  let horseLegalName = bound?.horseLegalName ?? ''
  if (horseLegalName === '') {
    const dsl = await store.findDslById(sale.dslId)
    const horse = dsl === null ? null : await store.findHorseById(dsl.horseId)
    horseLegalName = horse?.legalName ?? 'your horse'
  }

  await ensureMonthlySubscription(sale, horseLegalName)

  if (recorded.outcome === 'idempotent_replay') {
    // Sprint 02 delivery outbox: a replay re-runs PENDING rows with the
    // idempotent sale return (the confirmation send retriable without
    // duplicating anything — unique(sale_id, kind) guards the rows).
    const confirmation = await store.getSaleFollowup(sale.id, 'confirmation_email')
    if (confirmation !== null && confirmation.status !== 'sent') {
      const emailWarnings: string[] = []
      try {
        const receipt = await sendEngineEmail(
          {
            kind: 'buyer_sale_written',
            sale,
            horseLegalName,
          },
          emailSender,
        )
        await store.markSaleFollowupSent(sale.id, 'confirmation_email', receipt.resendMessageId)
      } catch (error) {
        emailWarnings.push(error instanceof Error ? error.message : 'confirmation email failed')
      }
      return {
        ok: true,
        value: { action: 'sale_written', sale, idempotentReplay: true, emailWarnings },
      }
    }
    return {
      ok: true,
      value: { action: 'sale_written', sale, idempotentReplay: true },
    }
  }

  const emailWarnings: string[] = []
  try {
    const receipt = await sendEngineEmail(
      {
        kind: 'buyer_sale_written',
        sale,
        horseLegalName,
      },
      emailSender,
    )
    await store.markSaleFollowupSent(sale.id, 'confirmation_email', receipt.resendMessageId)
  } catch (error) {
    emailWarnings.push(error instanceof Error ? error.message : 'buyer sale email failed')
  }
  try {
    await sendEngineEmail(
      {
        kind: 'founder_sale_succeeded',
        sale,
        horseLegalName,
      },
      emailSender,
    )
  } catch (error) {
    emailWarnings.push(error instanceof Error ? error.message : 'founder sale email failed')
  }

  return {
    ok: true,
    value: { action: 'sale_written', sale, idempotentReplay: false, emailWarnings },
  }
}

const CONTRACT_ID_PREFIX = /^ES-DSL-(\d{4})-(\d{6})$/
const CONTRACT_ID_SEQUENCE_SEED = 900018

const CONTRACT_ID_MAX_RETRIES = 3

/**
 * Allocates the next `ES-DSL-YYYY-NNNNNN` contract id (MODEL.md durable sale
 * record). The pilot seeds from the highest existing sequence across
 * checkouts + sales; the unique constraints retry-safe this against races.
 */
async function allocateContractId(store: PurchaseStore): Promise<string> {
  const year = new Date().getFullYear()
  let max = CONTRACT_ID_SEQUENCE_SEED
  for (const row of await store.listCheckoutSessions()) {
    if (row.contractId === null) continue
    const match = CONTRACT_ID_PREFIX.exec(row.contractId)
    if (match !== null && Number(match[1]) === year) {
      max = Math.max(max, Number(match[2]))
    }
  }
  for (const row of await store.listSales()) {
    const match = CONTRACT_ID_PREFIX.exec(row.contractId)
    if (match !== null && Number(match[1]) === year) {
      max = Math.max(max, Number(match[2]))
    }
  }
  for (let attempt = 0; attempt < CONTRACT_ID_MAX_RETRIES; attempt++) {
    const candidate = createContractId(year, max + 1)
    try {
      await store.reserveContractId(candidate)
      return candidate
    } catch {
      max++
      if (attempt === CONTRACT_ID_MAX_RETRIES - 1) throw new Error("contract id allocation exhausted retries")
    }
  }
  return createContractId(year, max + 1)
}
