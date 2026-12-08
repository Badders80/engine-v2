'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'

import { takePrewarmedPurchaseQuote, type PurchaseQuote } from '../../lib/purchaseQuote'
import { KYC_PENDING, kycView, type KycStatus as AccountKycSummary } from '../../lib/kycStatus'
import {
  PURCHASE_STAGES,
  formatMoney,
  formatStake,
  stakeEquals,
  type PurchaseKycState,
  type PurchasePaymentState,
  type PurchasePreview,
  type PurchasePreviewState,
  type PurchaseStage,
  type StakeQuote,
} from '../../lib/purchasePreview'
import { purchaseNameBlockReason } from '../../lib/nameConfirmation'
import NameConfirmation from './NameConfirmation'
import { Step1Terms } from './Step1Terms'
import { Step2Documents } from './Step2Documents'
import { Step3Kyc } from './Step3Kyc'
import { Step4Checkout } from './Step4Checkout'
import { Step5Confirm, type OwnershipRecord } from './Step5Confirm'
import { ACTION_CLASS, AlertIcon, SECONDARY_CLASS } from './purchaseUi'
import { REDIRECT_GRACE_MS } from '../../lib/beatTiming'
import { signOutAction } from '../../app/login/actions'

export type ServerQuote = PurchaseQuote

type QuoteState = {
  status: 'loading' | 'ready' | 'error'
  quote: ServerQuote | null
  ladder: number[]
  message: string | null
  updating: boolean
}

/**
 * The designer preview's Step 5 record. It is never a live holding: the
 * preview route never reads a sale, and the live flow only reaches the
 * complete state through the settlement read.
 */
const PREVIEW_OWNERSHIP: OwnershipRecord = {
  id: 'preview-sale',
  contractId: 'ES-DSL-2026-900018',
  stake: 0.5,
  amount: 500,
  pdsHash: 'sha256:preview-pds-9d1c4b7a',
  saHash: 'sha256:preview-sa-3f8a2c60',
  executedPackPdfHash: 'sha256:preview-pack-5b7e1d94',
  createdAt: '2026-12-07T00:00:00.000Z',
  stripeSessionId: 'cs_preview',
}

function roundTwo(value: number): number {
  return Math.round(value * 100) / 100
}

/** Engine single source of truth: the stake ladder is min → remaining, by step. */
function buildLadder(effectiveMinStake: number, maxStake: number, step: number): number[] {
  if (!Number.isFinite(effectiveMinStake) || effectiveMinStake <= 0) return []
  const ladder: number[] = []
  const max = Number.isFinite(maxStake) && maxStake >= effectiveMinStake ? maxStake : effectiveMinStake
  let value = roundTwo(effectiveMinStake)
  for (let index = 0; index < 24; index += 1) {
    ladder.push(roundTwo(value))
    if (value >= max) break
    value = roundTwo(value + step)
  }
  return ladder
}

function formatCampaignEnd(endDate: string): string {
  return new Intl.DateTimeFormat('en-NZ', {
    month: 'short',
    year: 'numeric',
    timeZone: 'Pacific/Auckland',
  }).format(new Date(endDate))
}

class StaleQuoteRequest extends Error {}

/** A proxy 4xx carries the engine's reason; 5xx is an outage. */
class EngineApiErrorWithStatus extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

type CompiledDocs = {
  stake: number
  quote: ServerQuote
  pack: { pds: { markdown: string; hash: string }; sa: { markdown: string; hash: string }; version: string }
  declarations: readonly string[]
}

type AcceptanceSnapshot = {
  dslId: string
  accountId: string
  stake: number
  pdsHash: string
  saHash: string
  pdsRead: boolean
  saRead: boolean
  pdsAccepted: boolean
  saAccepted: boolean
  declarations: string[]
  signature: string
  savedAt: number
}

const ACCEPTANCE_STORAGE_PREFIX = 'purchase-acceptance'
const ACCEPTANCE_TTL_MS = 2 * 60 * 60 * 1000

function acceptanceStorageKey(dslId: string, accountId: string): string {
  return `${ACCEPTANCE_STORAGE_PREFIX}:${dslId}:${accountId}`
}

function allDeclarationsMatched(
  compiled: readonly string[],
  accepted: readonly string[],
): boolean {
  return (
    compiled.length > 0 &&
    accepted.length === compiled.length &&
    compiled.every((item) => accepted.includes(item))
  )
}

function saveAcceptanceSnapshot(
  snapshot: AcceptanceSnapshot | null,
  dslId: string,
  accountId: string,
) {
  try {
    const key = acceptanceStorageKey(dslId, accountId)
    if (snapshot === null) {
      window.localStorage.removeItem(key)
      window.sessionStorage.removeItem(key)
      return
    }
    window.localStorage.setItem(key, JSON.stringify(snapshot))
  } catch {
    // Storage unavailable (private mode); acceptance stays in memory only.
  }
}

function readAcceptanceSnapshot(
  dslId: string,
  matching: {
    accountId: string
    stake: number
    pdsHash: string
    saHash: string
    declarations: readonly string[]
  },
): AcceptanceSnapshot | null {
  try {
    const key = acceptanceStorageKey(dslId, matching.accountId)
    const raw = window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key)
    if (raw === null) return null
    const parsed = JSON.parse(raw) as Partial<AcceptanceSnapshot>
    const expired =
      !Number.isFinite(parsed.savedAt) ||
      Date.now() - (parsed.savedAt ?? 0) > ACCEPTANCE_TTL_MS
    if (
      expired ||
      parsed.dslId !== dslId ||
      parsed.accountId !== matching.accountId ||
      !Number.isFinite(parsed.stake) ||
      Math.abs((parsed.stake ?? Number.NaN) - matching.stake) >= 0.005 ||
      parsed.pdsHash !== matching.pdsHash ||
      parsed.saHash !== matching.saHash
    ) {
      // Stale, expired, or different-account snapshot: remove it cleanly.
      window.localStorage.removeItem(key)
      window.sessionStorage.removeItem(key)
      return null
    }
    const rawDeclarations = Array.isArray(parsed.declarations)
      ? parsed.declarations.filter((item): item is string => typeof item === 'string')
      : []
    const matchedDeclarations = matching.declarations.filter((item) =>
      rawDeclarations.includes(item),
    )
    return {
      dslId: parsed.dslId as string,
      accountId: parsed.accountId as string,
      stake: parsed.stake as number,
      pdsHash: parsed.pdsHash as string,
      saHash: parsed.saHash as string,
      pdsRead: parsed.pdsRead === true,
      saRead: parsed.saRead === true,
      pdsAccepted: parsed.pdsAccepted === true,
      saAccepted: parsed.saAccepted === true,
      declarations: [...matchedDeclarations],
      signature: typeof parsed.signature === 'string' ? parsed.signature : '',
      savedAt: parsed.savedAt as number,
    }
  } catch {
    return null
  }
}

function signaturesMatch(typed: string, confirmed: string | null): boolean {
  if (confirmed === null) return false
  return typed.trim().length > 0 && typed.trim().toLowerCase() === confirmed.trim().toLowerCase()
}

export type PurchaseAccountSummary = {
  id: string
  firstName: string
  lastName: string
  fullName: string
  legalNameConfirmedAt: string | null
  kycVerifiedName: string | null
  kycStatus: AccountKycSummary
}

type PurchaseJourneyProps = {
  preview: PurchasePreview
  heroUrl: string | null
  initialView?: PurchasePreviewState
  initialSelectedIndex?: number
  initialStakeValue?: number
  initialSessionId?: string
  signedIn?: boolean
  accountSummary?: PurchaseAccountSummary | null
  previewMode?: boolean
  presentation?: 'page' | 'modal'
  onRequestClose?: () => void
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <circle cx="10" cy="10" r="7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6v4l3 2" />
    </svg>
  )
}

function currentStage(view: PurchasePreviewState): PurchaseStage {
  switch (view) {
    case 'terms':
      return 'terms'
    case 'accept':
      return 'accept'
    case 'kyc':
    case 'kyc-pending':
    case 'kyc-verified':
    case 'kyc-failed':
      return 'kyc'
    case 'pay':
    case 'payment-declined':
    case 'payment-cancelled':
      return 'pay'
    case 'confirming':
    case 'complete':
    case 'exception':
      return 'confirm'
  }
}

function currentKyc(view: PurchasePreviewState): PurchaseKycState {
  if (view === 'kyc-pending') return 'verification-pending'
  if (view === 'kyc-failed') return 'failed'
  if (view === 'kyc-verified') return 'verified'
  if (view === 'pay' || view === 'payment-declined' || view === 'payment-cancelled') return 'verified'
  if (view === 'confirming' || view === 'complete' || view === 'exception') return 'verified'
  return 'required'
}

function currentPayment(view: PurchasePreviewState): PurchasePaymentState {
  if (view === 'payment-declined') return 'declined'
  if (view === 'payment-cancelled') return 'cancelled'
  return 'ready'
}

const PURCHASE_STAGE_LABELS = [
  'Invest',
  'Verify & sign',
  'Identity check',
  'Stripe settlement',
  'Ownership active',
] as const

/**
 * The compact five-segment progress track.
 *
 * Every stage label stays in the accessibility tree; the active stage is also
 * stated in the caption under the track.
 */
function StageProgress({ stage }: { stage: PurchaseStage }) {
  const activeIndex = PURCHASE_STAGES.indexOf(stage)

  return (
    <div>
      <ol className="flex items-center gap-1.5" aria-label="Purchase progress">
        {PURCHASE_STAGES.map((item, index) => {
          const complete = index < activeIndex
          const active = index === activeIndex
          return (
            <li key={item} className="flex-1" aria-current={active ? 'step' : undefined}>
              <span
                className={[
                  'block h-1 rounded-pill',
                  complete || active ? 'bg-heading' : 'bg-border',
                ].join(' ')}
                aria-hidden="true"
              />
              <span className="sr-only">
                {PURCHASE_STAGE_LABELS[index]}
                {active ? ' (current step)' : complete ? ' (complete)' : ' (not started)'}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-2 label-spec text-muted-foreground">
        Step {activeIndex + 1} of {PURCHASE_STAGES.length} · {PURCHASE_STAGE_LABELS[activeIndex]}
      </p>
    </div>
  )
}

function PurchaseSummary({
  preview,
  quote,
  offer,
  heroUrl,
  stage,
}: {
  preview: PurchasePreview
  quote: StakeQuote
  offer: PurchasePreview['offer']
  heroUrl: string | null
  stage: PurchaseStage
}) {
  return (
    <div className="rounded-lg border border-border bg-surface p-5">
      <div className="flex items-center gap-4">
        {heroUrl ? (
          <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-raised">
            <Image
              src={heroUrl}
              alt={preview.horse.legalName}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
        ) : null}
        <div className="min-w-0">
          <p className="text-body font-medium leading-heading text-heading">
            {preview.horse.legalName}
          </p>
          <p className="mt-1 label-spec text-muted-foreground">
            Barn name {preview.horse.barnName}
            {preview.horse.trainer ? ` · ${preview.horse.trainer}` : ''}
          </p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4">
        <div>
          <dt className="label-spec text-muted-foreground">Due today</dt>
          <dd className="mt-1 font-mono text-body font-medium text-heading">
            {formatMoney(quote.initialNzd)}
          </dd>
        </div>
        <div>
          <dt className="label-spec text-muted-foreground">Monthly</dt>
          <dd className="mt-1 font-mono text-body font-medium text-heading">
            {formatMoney(quote.monthlyNzd)}
          </dd>
        </div>
        <div>
          <dt className="label-spec text-muted-foreground">Your share</dt>
          <dd className="mt-1 font-mono text-body font-medium text-heading">
            {offer.investorSplit}%
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-micro font-light leading-body text-muted-foreground">
        {stage === 'confirm'
          ? 'The final holding appears only after the payment and sale record agree.'
          : `${formatStake(quote.stake)} selected · ${formatStake(offer.remainingStake)} remains available. Your stake is reserved when checkout opens, not when it is selected.`}
      </p>
    </div>
  )
}
export function PurchaseJourney({
  preview,
  heroUrl,
  initialView = 'terms',
  initialSelectedIndex,
  initialStakeValue,
  initialSessionId,
  signedIn = false,
  accountSummary = null,
  previewMode = false,
  presentation = 'page',
  onRequestClose,
}: PurchaseJourneyProps) {
  useEffect(() => {
    document.body.classList.add('has-horse-conversion-bar')
    return () => document.body.classList.remove('has-horse-conversion-bar')
  }, [])

  useEffect(() => {
    return () => {
      if (stallTimerRef.current !== null) window.clearTimeout(stallTimerRef.current)
    }
  }, [])


  const [view, setView] = useState<PurchasePreviewState>(initialView)
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const requested = initialSelectedIndex
    // A live seed carries a single quote until the engine ladder arrives, so
    // the default index is clamped into the ladder the preview actually has.
    const fallback = Math.min(1, Math.max(0, preview.quotes.length - 1))
    return typeof requested === 'number' && Number.isInteger(requested)
      && requested >= 0 && requested < preview.quotes.length
      ? requested
      : fallback
  })
  const [account, setAccount] = useState(accountSummary)
  const [sessionId] = useState<string | null>(initialSessionId ?? null)
  // — Slice 09G: the settlement read. A checkout session with no sale row yet
  // is pending and never owned.
  const [settlementState, setSettlementState] = useState<
    'confirming' | 'complete' | 'settling'
  >('confirming')
  const [ownership, setOwnership] = useState<OwnershipRecord | null>(null)
  const [pendingNotice, setPendingNotice] = useState<string | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [statusBusy, setStatusBusy] = useState(false)
  // — Slice 09G: the state Step 5 renders. The live flow follows the
  // settlement read; the designer preview follows the state picker.
  const step5State: 'confirming' | 'complete' | 'settling' | 'exception' =
    view === 'exception'
      ? 'exception'
      : previewMode
        ? view === 'complete'
          ? 'complete'
          : 'confirming'
        : settlementState

  const readSettlement = useCallback(async (checkoutSessionId: string) => {
    setStatusBusy(true)
    setStatusError(null)
    try {
      const response = await fetch(
        `/api/purchase/status?session_id=${encodeURIComponent(checkoutSessionId)}`,
        { cache: 'no-store' },
      )
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        reason?: string
        pendingNotice?: string | null
        sale?: OwnershipRecord | null
      } | null
      if (!response.ok || !data || data.ok !== true) {
        setStatusError(
          typeof data?.reason === 'string' && data.reason.trim() !== ''
            ? data.reason
            : 'the purchase status could not be read right now',
        )
        return
      }
      if (data.sale) {
        setOwnership(data.sale)
        setPendingNotice(null)
        setSettlementState('complete')
        return
      }
      setOwnership(null)
      setPendingNotice(data.pendingNotice ?? null)
      setSettlementState('settling')
    } catch {
      setStatusError('the purchase status could not be read right now')
    } finally {
      setStatusBusy(false)
    }
  }, [])

  // — Slice 09G: the confirmation reads the live settlement for the session
  // the buyer came back with.
  useEffect(() => {
    if (view === 'exception' || sessionId === null) return
    void readSettlement(sessionId)
  }, [readSettlement, sessionId, view])
  const isLiveFlow = !previewMode
  const nameBlockReason = account
    ? purchaseNameBlockReason({
        fullName: account.fullName,
        legalNameConfirmedAt: account.legalNameConfirmedAt,
        kycVerifiedName: account.kycVerifiedName,
      })
    : 'sign in to confirm your legal name'
  const nameReady = previewMode || (signedIn && account !== null && nameBlockReason === null)

  // — Slice 09D: the attestation is the confirmed account name. There is no
  // second re-typed signature to keep in step with it.
  const confirmedFullName = account?.legalNameConfirmedAt ? account.fullName : ''
  const signatureReady = confirmedFullName.trim() !== ''

  // — Slice B: the engine is the only price authority. The fixture ladder is
  // preview mode only; live runs load the initial engine quote, then the
  // requested stake, one request per change with a stale-response guard.
  const [quoteState, setQuoteState] = useState<QuoteState>({
    status: 'loading',
    quote: null,
    ladder: [],
    message: null,
    updating: false,
  })
  const quoteRequestSeq = useRef(0)
  const lastRequestedStakeRef = useRef<number | undefined>(undefined)
  const openedDeepLinkGate = useRef(false)

  useEffect(() => {
    if (previewMode || signedIn || initialView === 'terms' || openedDeepLinkGate.current) return
    openedDeepLinkGate.current = true
    const stake = initialStakeValue ?? preview.quotes[selectedIndex]?.stake
    const returnPath = `/marketplace/${preview.horse.slug}/invest?view=${encodeURIComponent(initialView)}${stake === undefined ? '' : `&stake=${encodeURIComponent(String(stake))}`}`
    setView('terms')
    window.dispatchEvent(new CustomEvent('open-entry-gate', { detail: { returnPath } }))
  }, [initialStakeValue, initialView, preview.horse.slug, preview.quotes, previewMode, selectedIndex, signedIn])

  const requestQuote = useCallback(async (stake?: number): Promise<ServerQuote> => {
    const seq = ++quoteRequestSeq.current
    const prefetched = stake === undefined ? takePrewarmedPurchaseQuote(preview.dslId) : null
    let quote: ServerQuote | null = null

    if (prefetched !== null) {
      try {
        quote = await prefetched
      } catch {
        // A prewarm failure is non-fatal; the ordinary quote request below owns the error surface.
      }
    }

    if (quote === null) {
      const response = await fetch('/api/purchase/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          stake === undefined ? { dslId: preview.dslId } : { dslId: preview.dslId, stake },
        ),
        cache: 'no-store',
      })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        reason?: string
        quote?: ServerQuote
      } | null
      if (!response.ok || !data || data.ok !== true || data.quote === undefined) {
        const reason =
          typeof data?.reason === 'string' && data.reason.trim() !== ''
            ? data.reason
            : `the quote could not be loaded right now (HTTP ${response.status})`
        throw new EngineApiErrorWithStatus(reason, response.status)
      }
      quote = data.quote
    }

    if (seq !== quoteRequestSeq.current) throw new StaleQuoteRequest()
    return quote
  }, [preview.dslId])

  useEffect(() => {
    if (!isLiveFlow) return
    let cancelled = false
    async function run() {
      try {
        setQuoteState({ status: 'loading', quote: null, ladder: [], message: null, updating: false })
        const initial = await requestQuote(undefined)
        if (cancelled) return
        const ladder = buildLadder(initial.effectiveMinStake, initial.maxStake, initial.step)
        const wantedStake =
          initialStakeValue !== undefined && ladder.some((value) => stakeEquals(value, initialStakeValue))
            ? initialStakeValue
            : undefined
        if (wantedStake === undefined) {
          setQuoteState({ status: 'ready', quote: initial, ladder, message: null, updating: false })
          return
        }
        setQuoteState({ status: 'loading', quote: initial, ladder, message: null, updating: true })
        const requested = await requestQuote(wantedStake)
        if (cancelled) return
        lastRequestedStakeRef.current = wantedStake
        setQuoteState({ status: 'ready', quote: requested, ladder, message: null, updating: false })
      } catch (error) {
        if (error instanceof StaleQuoteRequest || cancelled) return
        setQuoteState((previous) => ({
          status: 'error',
          quote: previous.quote,
          ladder: previous.ladder,
          message: error instanceof Error ? error.message : 'the quote could not be loaded right now',
          updating: false,
        }))
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [initialStakeValue, requestQuote, isLiveFlow])

  async function requestStake(index: number, stake: number) {
    try {
      setQuoteState((previous) => ({ ...previous, status: 'ready', updating: true, message: null }))
      const next = await requestQuote(stake)
      lastRequestedStakeRef.current = stake
      setQuoteState((previous) => ({
        ...previous,
        status: 'ready',
        quote: next,
        message: null,
        updating: false,
      }))
      setSelectedIndex(index)
    } catch (error) {
      if (error instanceof StaleQuoteRequest) return
      const reason =
        error instanceof EngineApiErrorWithStatus
          ? error.message
          : 'the quote could not be loaded right now. Check your connection and try again.'
      const isClientRefusal = error instanceof EngineApiErrorWithStatus ? error.status < 500 : false
      setQuoteState((previous) => ({
        ...previous,
        updating: false,
        message: reason,
        status: isClientRefusal ? 'ready' : 'error',
      }))
    }
  }

  const [kycOverride, setKycOverride] = useState<AccountKycSummary | null>(null)
  const [identityBusy, setIdentityBusy] = useState(false)
  // — Slice 09E: the Stripe Identity session is a handoff, not a redirect. The
  // buyer leaves this page only when they choose to open it.
  const [identitySession, setIdentitySession] = useState<{
    url: string
    sessionId: string | null
  } | null>(null)

  async function startIdentity() {
    if (!documents || !signedIn || account === null || !nameReady || identityBusy) return
    if (!signatureReady || !signaturesMatch(confirmedFullName, account.fullName)) return
    setIdentityBusy(true)
    try {
      const response = await fetch('/api/purchase/identity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: preview.horse.slug,
          // — Slice 09E: the identity returns to the step it left, on the same
          // route the buyer is already on, with the stake and the modal context.
          returnPath: purchaseStatePath('kyc', quote.stake),
          acceptance: {
            pdsAccepted: pdsAccepted,
            saAccepted: saAccepted,
            declarationsAccepted: declarationsAccepted,
            typedSignature: confirmedFullName,
          },
        }),
        cache: 'no-store',
      })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        reason?: string
        outcome?:
          | { status: 'verified' }
          | { status: 'verification_required'; verificationUrl: string; verificationSessionId?: string }
      } | null
      if (!response.ok || !data || data.ok !== true || data.outcome === undefined) {
        setDocumentsMessage(
          typeof data?.reason === 'string' && data.reason.trim() !== '' ? data.reason : 'identity verification could not start',
        )
        return
      }
      if (data.outcome.status === 'verification_required') {
        setKycOverride(KYC_PENDING)
        setIdentitySession({
          url: data.outcome.verificationUrl,
          sessionId: data.outcome.verificationSessionId ?? null,
        })
        return
      }
      setKycOverride('verified')
      setIdentitySession(null)
      setView('pay')
    } catch {
      setDocumentsMessage('identity verification could not start right now')
    } finally {
      setIdentityBusy(false)
    }
  }

  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null)
  // — Slice 09F: the Stripe redirect is immediate. REDIRECT_GRACE_MS is only a
  // fallback for a browser that never leaves the page.
  const [checkoutStalled, setCheckoutStalled] = useState(false)
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null)
  const stallTimerRef = useRef<number | null>(null)

  function clearStallTimer() {
    if (stallTimerRef.current === null) return
    window.clearTimeout(stallTimerRef.current)
    stallTimerRef.current = null
  }

  async function startCheckout(options?: { force?: boolean }) {
    if (
      (!options?.force && checkoutBusy) ||
      !documents ||
      !signedIn ||
      account === null ||
      !nameReady ||
      !signatureReady
    ) {
      return
    }
    setCheckoutBusy(true)
    setCheckoutMessage(null)
    setCheckoutStalled(false)
    clearStallTimer()
    // — Slice 09F: the buyer has clicked Pay and has not left for Stripe within
    // REDIRECT_GRACE_MS. The fallback surface appears then, and never before.
    stallTimerRef.current = window.setTimeout(() => {
      stallTimerRef.current = null
      setCheckoutStalled(true)
    }, REDIRECT_GRACE_MS)
    try {
      const response = await fetch('/api/purchase/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: preview.horse.slug,
          dslId: preview.dslId,
          stake: quote.stake,
          // The cancel destination is validated by the purchase return policy:
          // it must land on this horse, with this stake, on the route the buyer
          // is already on.
          cancelPath: purchaseStatePath('payment-cancelled', quote.stake),
          // A successful payment returns into Step 5; the server appends the
          // session id itself.
          successPath: purchaseStatePath('confirming', quote.stake),
          acceptance: {
            pdsAccepted: pdsAccepted,
            saAccepted: saAccepted,
            declarationsAccepted: declarationsAccepted,
            typedSignature: confirmedFullName,
          },
        }),
        cache: 'no-store',
      })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        reason?: string
        checkout?: { checkoutUrl: string }
      } | null
      if (!response.ok || !data || data.ok !== true || data.checkout === undefined) {
        clearStallTimer()
        setCheckoutMessage(
          typeof data?.reason === 'string' && data.reason.trim() !== ''
            ? data.reason
            : 'checkout could not open right now',
        )
        return
      }
      setCheckoutUrl(data.checkout.checkoutUrl)
      // The navigation is immediate. The grace timer stays armed: if the
      // browser never leaves, it surfaces the retry surface instead.
      window.location.assign(data.checkout.checkoutUrl)
    } catch {
      clearStallTimer()
      setCheckoutMessage('checkout could not open right now')
    } finally {
      setCheckoutBusy(false)
    }
  }

  async function recheckIdentity() {
    if (identityBusy) return
    setIdentityBusy(true)
    try {
      const response = await fetch('/api/purchase/identity', { method: 'GET', cache: 'no-store' })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        kycStatus?: AccountKycSummary
        kycVerifiedName?: string | null
      } | null
      if (!response.ok || !data || data.ok !== true || typeof data.kycStatus !== 'string') return
      setKycOverride(data.kycStatus as AccountKycSummary)
      if (data.kycStatus === 'verified') setIdentitySession(null)
      setAccount((previous) =>
        previous === null
          ? previous
          : {
              ...previous,
              kycStatus: data.kycStatus as AccountKycSummary,
              kycVerifiedName:
                typeof data.kycVerifiedName === 'string' || data.kycVerifiedName === null
                  ? data.kycVerifiedName
                  : previous.kycVerifiedName,
            },
      )
    } catch {
      // The current display keeps the last known status; the buyer can retry.
    } finally {
      setIdentityBusy(false)
    }
  }

  function toggleDeclaration(declaration: string) {
    if (!documents) return
    setDeclarationsAccepted((previous) =>
      previous.includes(declaration)
        ? previous.filter((item) => item !== declaration)
        : [...previous, declaration],
    )
  }

  function selectAllDeclarations() {
    setDeclarationsAccepted((previous) =>
      previous.length === compiledDeclarations.length ? [] : [...compiledDeclarations],
    )
  }

  function selectStake(index: number) {
    const stake = quoteState.ladder[index]
    if (stake === undefined) return
    if (quoteState.updating) return
    if (quoteState.quote && stakeEquals(quoteState.quote.stake, stake)) return
    setSelectedIndex(index)
    void requestStake(index, stake)
  }

  function retryQuote() {
    if (quoteState.updating) return
    const stake = lastRequestedStakeRef.current
    if (stake !== undefined) {
      const index = quoteState.ladder.findIndex((value) => stakeEquals(value, stake))
      const targetIndex = index >= 0 ? index : 0
      void requestStake(targetIndex, stake)
      return
    }
    void (async () => {
      try {
        setQuoteState((previous) => ({ ...previous, status: 'loading', updating: false, message: null }))
        const initial = await requestQuote(undefined)
        setQuoteState({
          status: 'ready',
          quote: initial,
          ladder: buildLadder(initial.effectiveMinStake, initial.maxStake, initial.step),
          message: null,
          updating: false,
        })
      } catch (error) {
        if (error instanceof StaleQuoteRequest) return
        setQuoteState((previous) => ({
          ...previous,
          status: 'error',
          message: error instanceof Error ? error.message : 'the quote could not be loaded right now',
        }))
      }
    })()
  }

  // — Slice 09C: the selected stake and the current step live in the URL, so a
  // refresh, a redirect, or a return from identity restores the same decision
  // on the desktop modal and the mobile route alike. The desktop modal keeps
  // the horse route (`?buy=1`); it never jumps to `/invest`.
  const purchaseStatePath = useCallback(
    (nextView: PurchasePreviewState, nextStake: number): string => {
      const params = new URLSearchParams(window.location.search)
      params.set('view', nextView)
      params.set('stake', String(nextStake))
      if (presentation === 'modal') {
        params.set('buy', '1')
        return `${window.location.pathname}?${params.toString()}`
      }
      return `/marketplace/${preview.horse.slug}/invest?${params.toString()}`
    },
    [presentation, preview.horse.slug],
  )

  const liveStake = quoteState.quote?.stake

  useEffect(() => {
    if (!isLiveFlow || liveStake === undefined) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('stake') === String(liveStake) && params.get('view') === view) return
    window.history.replaceState(null, '', purchaseStatePath(view, liveStake))
  }, [isLiveFlow, liveStake, purchaseStatePath, view])

  // — Slice A: the server owns the Verify and Sign gate. The action redirects
  // to sign-in or legal-name confirmation, or back to this stage with the same
  // stake once the guard opens.
  // — Slice 09D: confirming the legal name returns the buyer where they
  // were. The desktop modal stays on the horse route (the modal is open there);
  // the mobile route returns to the full-screen journey.
  function verifyReturnPath(): string {
    const stake = quoteState.quote?.stake ?? preview.quotes[selectedIndex].stake
    const params = new URLSearchParams()
    params.set('view', 'accept')
    params.set('stake', String(stake))
    if (presentation === 'modal') {
      params.set('buy', '1')
      return `/marketplace/${preview.horse.slug}?${params.toString()}`
    }
    return `/marketplace/${preview.horse.slug}/invest?${params.toString()}`
  }

  function handleReviewAndSign() {
    if (!signedIn) {
      window.dispatchEvent(
        new CustomEvent('open-entry-gate', { detail: { returnPath: verifyReturnPath() } }),
      )
      return
    }
    const stake = quoteState.quote?.stake ?? preview.quotes[selectedIndex].stake
    window.history.replaceState(null, '', purchaseStatePath('accept', stake))
    setView('accept')
  }
  const [pdsRead, setPdsRead] = useState(false)
  const [pdsAccepted, setPdsAccepted] = useState(false)
  const [saRead, setSaRead] = useState(false)
  const [saAccepted, setSaAccepted] = useState(false)
  const [declarationsAccepted, setDeclarationsAccepted] = useState<string[]>([])
  const [documents, setDocuments] = useState<CompiledDocs | null>(null)
  const [documentsState, setDocumentsState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const [documentsMessage, setDocumentsMessage] = useState<string | null>(null)
  const documentsRequestSeq = useRef(0)

  const documentsLoadRef = useRef('')

  // — Slice C: the engine compiles the pack for the confirmed stake once the
  // investor reaches Verify and Sign. A stake change makes the pack stale and
  // clears acceptance; a full page return (identity redirect, browser back)
  // restores the acceptance snapshot from session storage when the compiled
  // hashes still match. Snapshot hashes other than the current pack are
  // removed at restore time, never served again.
  const loadDocuments = useCallback(async (stake: number): Promise<void> => {
    if (previewMode || !signedIn || account === null || !nameReady) return
    const seq = ++documentsRequestSeq.current
    setDocumentsState('loading')
    setDocumentsMessage(null)
    try {
      const response = await fetch('/api/purchase/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dslId: preview.dslId, stake }),
        cache: 'no-store',
      })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        reason?: string
        documents?: {
          quote: ServerQuote
          pack: CompiledDocs['pack']
          declarations: readonly string[]
        }
      } | null
      if (seq !== documentsRequestSeq.current) return
      if (!response.ok || !data || data.ok !== true || data.documents === undefined) {
        setDocumentsState('error')
        setDocumentsMessage(
          typeof data?.reason === 'string' && data.reason.trim() !== ''
            ? data.reason
            : `the investor pack could not be loaded (HTTP ${response.status})`,
        )
        return
      }
      const compiled: CompiledDocs = { stake, ...data.documents }
      setDocuments(compiled)
      setDocumentsState('ready')
      const snapshot = readAcceptanceSnapshot(preview.dslId, {
        accountId: account.id,
        stake,
        pdsHash: compiled.pack.pds.hash,
        saHash: compiled.pack.sa.hash,
        declarations: compiled.declarations,
      })
      if (snapshot && signaturesMatch(snapshot.signature, account.fullName)) {
        setPdsRead(snapshot.pdsRead)
        setPdsAccepted(snapshot.pdsAccepted)
        setSaRead(snapshot.saRead)
        setSaAccepted(snapshot.saAccepted)
        setDeclarationsAccepted(snapshot.declarations)
      } else {
        setPdsRead(false)
        setPdsAccepted(false)
        setSaRead(false)
        setSaAccepted(false)
        setDeclarationsAccepted([])
        saveAcceptanceSnapshot(null, preview.dslId, account.id)
      }
    } catch {
      if (seq !== documentsRequestSeq.current) return
      setDocumentsState('error')
      setDocumentsMessage('the investor pack could not be loaded right now')
    }
  }, [account, nameReady, preview.dslId, previewMode, signedIn])

  useEffect(() => {
    // — Slice 09E: the identity and payment steps reload the pack so the
    // persisted acceptance (stake, document hashes, the 4 declarations and the
    // confirmed-name attestation) is restored after a Stripe redirect.
    const stage = currentStage(view)
    if (stage !== 'accept' && stage !== 'kyc' && stage !== 'pay') return
    if (previewMode || !signedIn) return
    const stake = quoteState.quote?.stake
    if (stake === undefined) return
    // Stake-keyed identity only: a pending→ready transition must not re-arm
    // the fetch, or the loader loops forever on its own state changes.
    const identity = `stake:${stake}`
    if (documentsLoadRef.current === identity) return
    documentsLoadRef.current = identity
    void loadDocuments(stake)
  }, [loadDocuments, previewMode, quoteState.quote, signedIn, view])

  // Persist the acceptance snapshot whenever it changes and the pack is live.
  useEffect(() => {
    if (!documents || documentsState !== 'ready' || !account) return
    saveAcceptanceSnapshot(
      {
        dslId: preview.dslId,
        accountId: account.id,
        stake: documents.stake,
        pdsHash: documents.pack.pds.hash,
        saHash: documents.pack.sa.hash,
        pdsRead,
        saRead,
        pdsAccepted,
        saAccepted,
        declarations: declarationsAccepted,
        signature: confirmedFullName,
        savedAt: Date.now(),
      },
      preview.dslId,
      account.id,
    )
  }, [account, confirmedFullName, declarationsAccepted, documents, documentsState, pdsAccepted, pdsRead, preview.dslId, saAccepted, saRead])

  // A missing/mismatched name invalidates any previously compiled signature state.
  useEffect(() => {
    if (nameReady) return
    documentsLoadRef.current = ''
    setDocuments(null)
    setDocumentsState('idle')
    setDocumentsMessage(null)
    setPdsRead(false)
    setPdsAccepted(false)
    setSaRead(false)
    setSaAccepted(false)
    setDeclarationsAccepted([])
  }, [nameReady])

  // Reset documents when the stake changes away from the compiled one.
  useEffect(() => {
    const stake = quoteState.quote?.stake
    if (stake === undefined) {
      setDocuments(null)
      documentsLoadRef.current = ''
      return
    }
    if (documents !== null && !stakeEquals(documents.stake, stake)) {
      setDocuments(null)
      setDocumentsState('idle')
      setDocumentsMessage(null)
      documentsLoadRef.current = ''
      setPdsRead(false)
      setPdsAccepted(false)
      setSaRead(false)
      setSaAccepted(false)
      setDeclarationsAccepted([])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quoteState.quote])

  const serverQuote = quoteState.quote
  const stakeQuote: StakeQuote | null = previewMode
    ? preview.quotes[selectedIndex]
    : serverQuote
      ? {
          stake: serverQuote.stake,
          monthlyNzd: serverQuote.monthlyPaymentNzd,
          initialNzd: serverQuote.initialPaymentNzd,
        }
      : null
  const resolvedOffer: PurchasePreview['offer'] | null = previewMode
    ? preview.offer
    : serverQuote
      ? {
          horseName: serverQuote.horseLegalName,
          slug: preview.horse.slug,
          listedStake: serverQuote.maxStake,
          remainingStake: serverQuote.maxStake,
          minimumStake: serverQuote.effectiveMinStake,
          step: serverQuote.step,
          investorSplit: serverQuote.investorSplit,
          campaignEnd: formatCampaignEnd(serverQuote.endDate),
        }
      : null
  const resolvedRefundSentence = previewMode
    ? preview.refundSentence
    : serverQuote?.refundSentence ?? preview.refundSentence
  const ladder = previewMode ? preview.quotes.map((option) => option.stake) : quoteState.ladder

  const quote: StakeQuote = stakeQuote ?? preview.quotes[selectedIndex]
  const stage = currentStage(view)
  const kycState: PurchaseKycState = previewMode
    ? currentKyc(view)
    : (() => {
        const overridden = kycOverride ?? (account ? kycView(account.kycStatus) : null)
        return overridden === 'verified'
          ? 'verified'
          : overridden === KYC_PENDING
            ? 'verification-pending'
            : overridden === 'failed'
              ? 'failed'
              : 'required'
      })()
  const paymentState = currentPayment(view)
  function documentSigned(): boolean {
    return (
      pdsAccepted &&
      saAccepted &&
      allDeclarationsMatched(compiledDeclarations, declarationsAccepted) &&
      signatureReady
    )
  }

  // The 4 canonical NZTR declarations come from the compiled pack, so the
  // buyer accepts exactly the wording the engine compiled and the engine
  // checks at checkout.
  const compiledDeclarations: readonly string[] = documents?.declarations ?? []

  const legalComplete =
    nameReady &&
    pdsRead &&
    pdsAccepted &&
    saRead &&
    saAccepted &&
    allDeclarationsMatched(compiledDeclarations, declarationsAccepted) &&
    signatureReady

  const action = (() => {
    if (stage === 'terms') {
      return { label: 'Review and sign', onClick: handleReviewAndSign, href: null, disabled: false }
    }
    if (stage === 'accept') {
      if (!nameReady) {
        return { label: 'Confirm your legal name', onClick: null, href: null, disabled: true }
      }
      return {
        label: 'Accept & Complete',
        onClick: () => setView('kyc'),
        href: null,
        disabled: !legalComplete,
      }
    }
    if (stage === 'kyc') {
      if (!nameReady) {
        return { label: 'Confirm your legal name', onClick: null, href: null, disabled: true }
      }
      if (!legalComplete) {
        return {
          label: 'Complete legal review',
          onClick: () => setView('accept'),
          href: null,
          disabled: false,
        }
      }
      if (kycState === 'required') {
        return { label: 'Start identity verification', onClick: startIdentity, href: null, disabled: identityBusy }
      }
      if (kycState === 'verification-pending') {
        return { label: 'Check status', onClick: recheckIdentity, href: null, disabled: identityBusy }
      }
      if (kycState === 'failed') {
        return { label: 'Check status', onClick: recheckIdentity, href: null, disabled: identityBusy }
      }
      return { label: 'Continue to payment', onClick: () => setView('pay'), href: null, disabled: false }
    }
    if (stage === 'pay') {
      // Step 4 owns its own primary CTA inside Step4Checkout, so the sticky
      // footer is not rendered on this step.
      return { label: 'Pay', onClick: null, href: null, disabled: true }
    }
    if (stage === 'confirm') {
      // Step 5 owns the ownership record; the sticky footer only mirrors the
      // live settlement. A payment that has not settled never claims ownership.
      if (step5State === 'exception') {
        return { label: 'Contact support', onClick: null, href: 'mailto:support@evolutionstables.nz', disabled: false }
      }
      if (step5State === 'complete') {
        return { label: 'Open MyStable', onClick: null, href: '/mystable', disabled: false }
      }
      return {
        label: 'Check purchase status',
        onClick: () => {
          if (sessionId !== null) {
            void readSettlement(sessionId)
            return
          }
          setView('complete')
        },
        href: null,
        disabled: statusBusy,
      }
    }
    return { label: 'Contact support', onClick: null, href: 'mailto:support@evolutionstables.nz', disabled: false }
  })()

  if (isLiveFlow && (!stakeQuote || !resolvedOffer) && !previewMode) {
    const failed = quoteState.status === 'error' && quoteState.message !== null
    const LoadingShell = presentation === 'modal' ? 'div' : 'main'
    return (
      <LoadingShell className={presentation === 'modal' ? 'bg-transparent pb-24 text-ink' : 'bg-canvas pb-32 text-ink lg:pb-0'}>
        <section className={presentation === 'modal' ? 'mx-auto w-full max-w-5xl px-6 pb-16 pt-6 md:px-8 md:pt-8' : 'mx-auto w-full max-w-6xl px-12 pb-24 pt-28 md:px-16 md:pt-32 lg:px-20'}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            {onRequestClose ? (
              <button
                type="button"
                onClick={onRequestClose}
                className="label-action inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
              >
                <span aria-hidden="true">←</span> Close purchase
              </button>
            ) : (
              <Link
                href={`/marketplace/${preview.horse.slug}`}
                className="label-action inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
              >
                <span aria-hidden="true">←</span> Back to {preview.horse.legalName}
              </Link>
            )}
            <p className="label-spec text-muted-foreground">Investor checkout</p>
          </div>

          <div className="mt-10 max-w-2xl rounded-lg border border-border bg-surface p-8 shadow-panel" aria-live="polite">
            {failed ? (
              <>
                <span className="inline-flex size-11 items-center justify-center rounded-pill border border-destructive/40 text-destructive">
                  <AlertIcon />
                </span>
                <h1 className="mt-6 text-section-heading font-light leading-display tracking-display text-heading">
                  The live quote is unavailable
                </h1>
                <p className="mt-4 max-w-xl text-body-small font-light leading-body text-ink">
                  {quoteState.message}
                </p>
                <button
                  type="button"
                  onClick={retryQuote}
                  disabled={quoteState.updating}
                  className={`${ACTION_CLASS} mt-8 w-auto`}
                >
                  Try the quote again
                  <ArrowIcon />
                </button>
              </>
            ) : (
              <>
                <span className="inline-flex size-11 items-center justify-center rounded-pill border border-border text-muted-foreground">
                  <ClockIcon />
                </span>
                <h1 className="mt-6 text-section-heading font-light leading-display tracking-display text-heading">
                  Loading the live quote
                </h1>
                <p className="mt-4 max-w-xl text-body-small font-light leading-body text-ink">
                  The engine sets the price for this offer. Financial figures appear here the moment the quote arrives.
                </p>
              </>
            )}
          </div>
        </section>
      </LoadingShell>
    )
  }

  const Shell = presentation === 'modal' ? 'div' : 'main'
  const headingClass =
    'text-section-heading font-light leading-display tracking-display text-heading'
  const columnClass =
    presentation === 'modal'
      ? 'mx-auto w-full max-w-[512px] px-4 pb-6 pt-4'
      : 'mx-auto w-full max-w-[512px] px-4 pb-24 pt-28'

  return (
    <Shell className={presentation === 'modal' ? 'bg-transparent text-ink' : 'bg-canvas text-ink'}>
      <section className={columnClass}>
        <div className="flex items-center justify-between gap-3">
          {onRequestClose ? (
            <button
              type="button"
              onClick={onRequestClose}
              className="label-action inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              <span aria-hidden="true">←</span> Close purchase
            </button>
          ) : (
            <Link
              href={`/marketplace/${preview.horse.slug}`}
              className="label-action inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              <span aria-hidden="true">←</span> Back to {preview.horse.legalName}
            </Link>
          )}

          {signedIn ? (
            <form action={signOutAction}>
              <input
                type="hidden"
                name="next"
                value={
                  presentation === 'modal'
                    ? `/marketplace/${preview.horse.slug}`
                    : `/marketplace/${preview.horse.slug}/invest?view=${view}&stake=${quote.stake}`
                }
              />
              <button
                type="submit"
                className="label-action min-h-11 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
              >
                Sign out
              </button>
            </form>
          ) : null}
        </div>

        <div className="mt-5">
          <h1 className={headingClass}>
            Your <span className="type-accent text-gold">stake</span> in {preview.horse.legalName}
          </h1>
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            Review the terms, sign the legal pack and complete identity before the payment step.
            You can refresh or return without losing recorded acceptance.
          </p>
        </div>

        {previewMode ? (
          <div className="mt-5 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-raised p-4">
            <label htmlFor="preview-state" className="label-spec text-muted-foreground">
              Preview state
            </label>
            <select
              id="preview-state"
              value={view}
              onChange={(event) => setView(event.target.value as PurchasePreviewState)}
              className="min-h-11 rounded-sm border border-border bg-surface px-3 text-body-small text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              <option value="terms">1 · Terms</option>
              <option value="accept">2 · Verify and sign</option>
              <option value="kyc">3 · Identity check</option>
              <option value="kyc-pending">3 · KYC pending</option>
              <option value="kyc-verified">3 · KYC verified</option>
              <option value="kyc-failed">3 · KYC failed</option>
              <option value="pay">4 · Payment</option>
              <option value="payment-declined">4 · Payment declined</option>
              <option value="payment-cancelled">4 · Payment cancelled</option>
              <option value="confirming">5 · Confirming</option>
              <option value="complete">5 · Complete</option>
              <option value="exception">5 · Exception</option>
            </select>
          </div>
        ) : null}

        <div className="mt-6 space-y-6">
          <StageProgress stage={stage} />

          {stage === 'accept' || stage === 'kyc' || stage === 'pay' ? (
            <div>
              <button
                type="button"
                onClick={() =>
                  setView(stage === 'accept' ? 'terms' : stage === 'kyc' ? 'accept' : 'kyc')
                }
                className="label-action inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
              >
                <span aria-hidden="true">←</span>
                {stage === 'accept'
                  ? 'Back to terms'
                  : stage === 'kyc'
                    ? 'Back to legal documents'
                    : 'Back to identity'}
              </button>
            </div>
          ) : null}

          {stage !== 'terms' ? (
            <PurchaseSummary
              preview={preview}
              quote={quote}
              offer={resolvedOffer ?? preview.offer}
              heroUrl={heroUrl}
              stage={stage}
            />
          ) : null}

          <div key={stage} className="transition duration-step starting:opacity-0">
            {stage === 'terms' ? (
              <Step1Terms
                ladder={ladder}
                offer={resolvedOffer ?? preview.offer}
                refundSentence={resolvedRefundSentence}
                selectedStake={quote.stake}
                quote={quote}
                stakeUpdating={quoteState.updating}
                onSelectStake={selectStake}
              />
            ) : null}

            {(stage === 'accept' || stage === 'kyc') ? (
              <div className="space-y-6">
                {account && (stage === 'accept' || !nameReady) ? (
                  <NameConfirmation
                    account={account}
                    returnPath={verifyReturnPath()}
                    disabled={previewMode}
                  />
                ) : null}

                {stage === 'accept' ? (
                  nameReady ? (
                    documentsState === 'ready' && documents !== null ? (
                      <Step2Documents
                        horse={preview.horse}
                        campaignEnd={(resolvedOffer ?? preview.offer).campaignEnd}
                        investorSplit={(resolvedOffer ?? preview.offer).investorSplit}
                        pack={documents.pack}
                        declarations={compiledDeclarations}
                        pdsRead={pdsRead}
                        pdsAccepted={pdsAccepted}
                        saRead={saRead}
                        saAccepted={saAccepted}
                        declarationsAccepted={declarationsAccepted}
                        onPdsRead={setPdsRead}
                        onPdsAccepted={setPdsAccepted}
                        onSaRead={setSaRead}
                        onSaAccepted={setSaAccepted}
                        onToggleDeclaration={toggleDeclaration}
                        onSelectAllDeclarations={selectAllDeclarations}
                      />
                    ) : (
                      <section className="rounded-lg border border-border bg-surface p-5">
                        <h2 className="text-card-heading font-medium text-heading">
                          Compiling your Investor Pack
                        </h2>
                        {documentsState === 'error' ? (
                          <div
                            role="alert"
                            className="mt-4 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3"
                          >
                            <p className="text-body-small font-medium text-destructive">
                              {documentsMessage}
                            </p>
                          </div>
                        ) : (
                          <p className="mt-3 flex items-center gap-3 text-body-small font-light text-muted-foreground">
                            <ClockIcon />
                            The engine is compiling the Investor Pack for your stake…
                          </p>
                        )}
                        {documentsState === 'error' ? (
                          <button
                            type="button"
                            onClick={() => (documentsLoadRef.current = '')}
                            className={`${SECONDARY_CLASS} mt-5 w-auto`}
                          >
                            Try the pack again
                            <ArrowIcon />
                          </button>
                        ) : null}
                      </section>
                    )
                  ) : (
                    <section className="rounded-lg border border-border bg-surface p-5">
                      <h2 className="text-card-heading font-medium text-heading">
                        Confirm your name to continue
                      </h2>
                      <p className="mt-3 text-body-small font-light leading-body text-ink">
                        The Investor Pack stays locked until your first and last name are confirmed
                        and any identity mismatch is resolved.
                      </p>
                    </section>
                  )
                ) : null}

                {stage === 'kyc' && nameReady ? (
                  <Step3Kyc
                    kycState={kycState}
                    verificationUrl={identitySession?.url ?? null}
                    verificationSessionId={identitySession?.sessionId ?? null}
                    documentsMessage={documentsMessage}
                  />
                ) : null}
              </div>
            ) : null}

            {stage === 'pay' ? (
              <Step4Checkout
                offer={resolvedOffer ?? preview.offer}
                quote={quote}
                refundSentence={resolvedRefundSentence}
                paymentState={paymentState}
                checkoutMessage={checkoutBusy || !previewMode ? checkoutMessage : null}
                checkoutBusy={checkoutBusy}
                payReady={signatureReady && documentSigned()}
                stalled={checkoutStalled}
                checkoutUrl={checkoutUrl}
                onPay={previewMode ? () => setView('confirming') : startCheckout}
                onRetry={() => {
                  setCheckoutStalled(false)
                  void startCheckout({ force: true })
                }}
              />
            ) : null}

            {stage === 'confirm' ? (
              <Step5Confirm
                state={step5State}
                sessionId={sessionId}
                sale={previewMode && step5State === 'complete' ? PREVIEW_OWNERSHIP : ownership}
                pendingNotice={pendingNotice}
                errorMessage={statusError}
                busy={statusBusy}
                horseSlug={preview.horse.slug}
                onRefresh={() => {
                  if (sessionId !== null) void readSettlement(sessionId)
                }}
              />
            ) : null}
          </div>
        </div>

        {stage === 'pay' ? null : (
        <div
          data-purchase-footer=""
          className="sticky bottom-0 z-sticky -mx-4 mt-8 border-t border-border bg-canvas/95 px-4 pt-3 backdrop-blur-md"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          {action.href ? (
            <Link href={action.href} className={ACTION_CLASS}>
              {action.label}
              <ArrowIcon />
            </Link>
          ) : (
            <button
              type="button"
              onClick={action.onClick ?? undefined}
              disabled={action.disabled}
              className={ACTION_CLASS}
            >
              {action.label}
              <ArrowIcon />
            </button>
          )}
          <p className="mt-2 text-center text-micro font-light leading-body text-muted-foreground">
            {preview.legal.packVersion
              ? `Legal pack ${preview.legal.packVersion} · `
              : ''}Your acceptance is recorded before payment.
          </p>
        </div>
        )}
      </section>
    </Shell>
  )
}
