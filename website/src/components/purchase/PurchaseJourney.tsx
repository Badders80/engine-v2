'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import {
  purchaseShellCopy,
  step1Copy,
  step2Copy,
  step3Copy,
  step4Copy,
  step5Copy,
} from '../../content/purchase'
import { takePrewarmedPurchaseQuote, type PurchaseQuote } from '../../lib/purchaseQuote'
import { KYC_PENDING, kycView, type KycStatus as AccountKycSummary } from '../../lib/kycStatus'
import {
  MULAN_PURCHASE_DOCUMENTS,
  PURCHASE_STAGES,
  buildStakeLadder,
  defaultStakeIndex,
  defaultStartingStake,
  formatMoney,
  monthsRemainingInLease,
  stakeEquals,
  type PurchaseKycState,
  type PurchasePaymentState,
  type PurchasePreview,
  type PurchasePreviewState,
  type PurchaseStage,
  type StakeQuote,
} from '../../lib/purchasePreview'
import { purchaseNameBlockReason } from '../../lib/nameConfirmation'
import { Step1Terms } from './Step1Terms'
import { Step2Kyc } from './Step2Kyc'
import { Step3Documents } from './Step3Documents'
import { Step4Checkout } from './Step4Checkout'
import { Step5CompletionActions, Step5Confirm, type OwnershipRecord } from './Step5Confirm'
import { Button } from '../ui/Button'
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
  quote?: ServerQuote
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
  kycFailureNotifiedAt: string | null
  kycStatus: AccountKycSummary
}

type PurchaseJourneyProps = {
  preview: PurchasePreview
  /**
   * The horse photo the callers already resolve. The sheet no longer carries a
   * persistent horse card, so no surface reads it yet; the ownership record on
   * Step 5 is the next one that could.
   */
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
  if (
    view === 'kyc-verified' ||
    view === 'accept' ||
    view === 'pay' ||
    view === 'payment-declined' ||
    view === 'payment-cancelled' ||
    view === 'confirming' ||
    view === 'complete' ||
    view === 'exception'
  ) {
    return 'verified'
  }
  return 'required'
}

function currentPayment(view: PurchasePreviewState): PurchasePaymentState {
  if (view === 'payment-declined') return 'declined'
  if (view === 'payment-cancelled') return 'cancelled'
  return 'ready'
}

const PURCHASE_STAGE_LABELS = purchaseShellCopy.stages

/**
 * The compact five-segment progress track.
 *
 * Every stage label stays in the accessibility tree. On Steps 1–4, segments
 * through the active step fill in emerald (`bg-status-active`) and the next
 * segment cues ahead in gold (`bg-gold`); on Step 5, the final segment stays
 * gold until settlement completes, then all five segments turn emerald.
 */
function StageProgress({
  stage,
  finalState,
}: {
  stage: PurchaseStage
  finalState?: 'confirming' | 'complete' | 'settling' | 'exception'
}) {
  const activeIndex = PURCHASE_STAGES.indexOf(stage)

  return (
    <ol className="flex items-center gap-1.5" aria-label={purchaseShellCopy.progressLabel}>
      {PURCHASE_STAGES.map((item, index) => {
        const finalStage = stage === 'confirm'
        const finalComplete = finalStage && finalState === 'complete'
        const complete = finalComplete || index < activeIndex
        const active = index === activeIndex
        const filled = finalComplete || (finalStage ? index < activeIndex : index <= activeIndex)
        const nextUp = finalStage ? !finalComplete && index === activeIndex : index === activeIndex + 1
        const stateLabel =
          active && finalComplete
            ? ` (${purchaseShellCopy.currentStepComplete})`
            : active && finalState === 'exception'
              ? ` (${purchaseShellCopy.paymentReview})`
              : active
                ? ` (${purchaseShellCopy.currentStep})`
                : complete
                  ? ` (${purchaseShellCopy.complete})`
                  : ` (${purchaseShellCopy.notStarted})`
        return (
          <li key={item} className="flex-1" aria-current={active ? 'step' : undefined}>
            <span
              className={[
                'block h-0.5 rounded-pill',
                filled
                  ? 'bg-status-active'
                  : nextUp
                    ? 'bg-gold'
                    : 'bg-border',
              ].join(' ')}
              aria-hidden="true"
            />
            <span className="sr-only">
              {PURCHASE_STAGE_LABELS[index]}
              {stateLabel}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

type SheetAction = {
  label: string
  onClick: (() => void) | null
  href: string | null
  disabled: boolean
}

/**
 * The pinned sheet header.
 *
 * One utility row, one title, one eyebrow and the progress track. The title is
 * the horse on every step; the eyebrow carries the step. Nothing else lives
 * here, so the header never changes height between steps.
 */
function SheetHeader({
  stage,
  title,
  signedIn,
  signOutNext,
  onBack,
  backHref,
  onClose,
  closeHref,
  finalState,
  overlay = true,
}: {
  stage: PurchaseStage
  title: string
  signedIn: boolean
  signOutNext: string
  onBack: () => void
  backHref: string | null
  onClose: () => void
  closeHref: string | null
  finalState?: 'confirming' | 'complete' | 'settling' | 'exception'
  overlay?: boolean
}) {
  const activeIndex = PURCHASE_STAGES.indexOf(stage)
  const chromeClass =
    'inline-flex min-h-11 items-center gap-2 text-body-small font-light text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge'
  const closeClass =
    'inline-flex size-11 items-center justify-center rounded-pill text-body-small font-light text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge'

  return (
    <header
      className={
        overlay
          ? 'relative shrink-0 px-4 pt-2 sm:sticky sm:top-0 sm:z-10 sm:px-6'
          : 'relative shrink-0 bg-canvas px-4 pt-2 sm:px-6'
      }
    >
      {overlay ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -bottom-6 bg-canvas/85 backdrop-blur-2xl"
          style={{
            maskImage: 'linear-gradient(to bottom, black 0%, black 68%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 68%, transparent 100%)',
          }}
        />
      ) : null}

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          {backHref ? (
            <Link href={backHref} className={chromeClass}>
              <span aria-hidden="true">←</span> {purchaseShellCopy.back}
            </Link>
          ) : (
            <button type="button" onClick={onBack} className={chromeClass}>
              <span aria-hidden="true">←</span> {purchaseShellCopy.back}
            </button>
          )}

          <div className="flex items-center gap-1">
            {signedIn ? (
              <form action={signOutAction}>
                <input type="hidden" name="next" value={signOutNext} />
                <button type="submit" className={`${chromeClass} px-3`}>
                  {purchaseShellCopy.signOut}
                </button>
              </form>
            ) : null}
            {closeHref ? (
              <Link href={closeHref} aria-label={purchaseShellCopy.close} className={closeClass}>
                <span aria-hidden="true">✕</span>
              </Link>
            ) : (
              <button type="button" onClick={onClose} aria-label={purchaseShellCopy.close} className={closeClass}>
                <span aria-hidden="true">✕</span>
              </button>
            )}
          </div>
        </div>

        <h1 className="mt-1 truncate text-2xl font-light leading-heading text-heading">{title}</h1>
        <p className="mt-1 label-eyebrow text-muted-foreground">
          {purchaseShellCopy.stepProgress(
            activeIndex + 1,
            PURCHASE_STAGES.length,
            PURCHASE_STAGE_LABELS[activeIndex],
          )}
        </p>
        <div className="mt-3 pb-3">
          <StageProgress stage={stage} finalState={finalState} />
        </div>
      </div>
    </header>
  )
}

/**
 * The pinned sheet footer.
 *
 * One primary action and one line of fine print. A step with no footer action
 * still renders the zone. On scrolling steps, a feathered backdrop blurs content
 * scrolling underneath without a hard border rule.
 */
function SheetFooter({
  action,
  children,
  footerSlot,
  overlay = true,
}: {
  action: SheetAction | null
  children: ReactNode
  footerSlot?: ReactNode
  overlay?: boolean
}) {
  return (
    <footer
      data-purchase-footer=""
      className={
        overlay
          ? 'pointer-events-auto absolute inset-x-0 bottom-0 z-10 px-4 pt-3 sm:px-6'
          : 'relative shrink-0 bg-canvas/95 px-4 pt-3 backdrop-blur-2xl sm:px-6'
      }
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      {overlay ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-6 bottom-0 bg-canvas/85 backdrop-blur-2xl"
          style={{
            maskImage: 'linear-gradient(to top, black 0%, black 68%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, black 0%, black 68%, transparent 100%)',
          }}
        />
      ) : null}

      <div className="relative mx-auto w-full max-w-[416px]">
        <div data-purchase-footer-action="" className="h-12 min-h-12">
          {footerSlot ?? (action ? (
            <Button
              fullWidth
              className="h-full min-h-12"
              href={action.href}
              onClick={action.onClick ?? undefined}
              disabled={action.disabled}
            >
              {action.label}
              <ArrowIcon />
            </Button>
          ) : null)}
        </div>
        <div data-purchase-footer-caption="" className="min-h-8">
          {children}
        </div>
      </div>
    </footer>
  )
}
export function PurchaseJourney({
  preview,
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
    const fallback = defaultStakeIndex(preview.quotes.map((entry) => entry.stake))
    return typeof requested === 'number' && Number.isInteger(requested)
      && requested >= 0 && requested < preview.quotes.length
      ? requested
      : fallback
  })
  const [account, setAccount] = useState(accountSummary)
  const [identityConfirmed, setIdentityConfirmed] = useState(false)
  const [documentPaneOpen, setDocumentPaneOpen] = useState(false)
  const [sessionId] = useState<string | null>(initialSessionId ?? null)

  useEffect(() => {
    setIdentityConfirmed(false)
  }, [account?.id, account?.kycVerifiedName, preview.horse.slug])
  // — Slice 09G: the settlement read. A checkout session with no sale row yet
  // is pending and never owned.
  const [settlementState, setSettlementState] = useState<
    'confirming' | 'complete' | 'settling'
  >('confirming')
  const [ownership, setOwnership] = useState<OwnershipRecord | null>(null)
  const [statusRefreshFailed, setStatusRefreshFailed] = useState(false)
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
    setStatusRefreshFailed(false)
    try {
      const response = await fetch(
        `/api/purchase/status?session_id=${encodeURIComponent(checkoutSessionId)}`,
        { cache: 'no-store' },
      )
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        sale?: OwnershipRecord | null
      } | null
      if (!response.ok || !data || data.ok !== true) {
        setStatusRefreshFailed(true)
        return
      }
      if (data.sale) {
        setOwnership(data.sale)
        setSettlementState('complete')
        return
      }
      setOwnership(null)
      setSettlementState('settling')
    } catch {
      setStatusRefreshFailed(true)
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
        kycStatus: account.kycStatus,
        kycVerifiedName: account.kycVerifiedName,
      })
    : 'sign in to complete identity verification'
  const nameReady = previewMode || (signedIn && account !== null && nameBlockReason === null)

  // KYC is the legal-name authority for the contract and signature.
  const confirmedFullName = previewMode
    ? 'ALEXANDER BADDELEY'
    : account?.kycVerifiedName ?? ''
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
        const ladder = buildStakeLadder(initial.effectiveMinStake, initial.maxStake, initial.step)
        const wantedStake =
          initialStakeValue !== undefined && ladder.some((value) => stakeEquals(value, initialStakeValue))
            ? initialStakeValue
            : defaultStartingStake(ladder)
        if (wantedStake === undefined || stakeEquals(wantedStake, initial.stake)) {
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
    if (!signedIn || account === null || identityBusy) return
    setIdentityBusy(true)
    try {
      const response = await fetch('/api/purchase/identity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: preview.horse.slug,
          horseLegalName: preview.horse.legalName,
          stake: quote.stake,
          // Identity precedes document acceptance. Stripe's verified legal name
          // becomes the authority used to compile and sign the pack.
          returnPath: purchaseStatePath('kyc', quote.stake),
        }),
        cache: 'no-store',
      })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        reason?: string
        outcome?:
          | { status: 'verified'; legalName?: string | null }
          | { status: 'verification_required'; verificationUrl: string; verificationSessionId?: string }
      } | null
      if (!response.ok || !data || data.ok !== true || data.outcome === undefined) {
        setDocumentsMessage(
          typeof data?.reason === 'string' && data.reason.trim() !== '' ? data.reason : 'identity verification could not start',
        )
        return
      }
      const outcome = data.outcome
      if (outcome.status === 'verification_required') {
        setKycOverride(KYC_PENDING)
        setIdentitySession({
          url: outcome.verificationUrl,
          sessionId: outcome.verificationSessionId ?? null,
        })
        return
      }
      setKycOverride('verified')
      setIdentitySession(null)
      setAccount((previous) =>
        previous === null
          ? previous
          : {
              ...previous,
              kycStatus: 'verified',
              kycVerifiedName: outcome.legalName ?? previous.kycVerifiedName,
            },
      )
      setView('accept')
    } catch {
      setDocumentsMessage('identity verification could not start right now')
    } finally {
      setIdentityBusy(false)
    }
  }

  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [checkoutFailed, setCheckoutFailed] = useState(false)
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
    setCheckoutFailed(false)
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
        checkout?: { checkoutUrl: string }
      } | null
      if (!response.ok || !data || data.ok !== true || data.checkout === undefined) {
        clearStallTimer()
        setCheckoutFailed(true)
        return
      }
      setCheckoutUrl(data.checkout.checkoutUrl)
      // The navigation is immediate. The grace timer stays armed: if the
      // browser never leaves, it surfaces the retry surface instead.
      window.location.assign(data.checkout.checkoutUrl)
    } catch {
      clearStallTimer()
      setCheckoutFailed(true)
    } finally {
      setCheckoutBusy(false)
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
        const ladder = buildStakeLadder(initial.effectiveMinStake, initial.maxStake, initial.step)
        const target = defaultStartingStake(ladder)
        const resolved =
          target !== undefined && !stakeEquals(target, initial.stake)
            ? await requestQuote(target)
            : initial
        setQuoteState({
          status: 'ready',
          quote: resolved,
          ladder,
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
    params.set('view', 'kyc')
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
    window.history.replaceState(null, '', purchaseStatePath('kyc', stake))
    setView('kyc')
  }
  const [pdsRead, setPdsRead] = useState(false)
  const [pdsAccepted, setPdsAccepted] = useState(false)
  const [saRead, setSaRead] = useState(false)
  const [saAccepted, setSaAccepted] = useState(false)
  const [declarationsAccepted, setDeclarationsAccepted] = useState<string[]>([])
  const previewDocuments: CompiledDocs | null = previewMode
    ? {
        stake: preview.quotes[selectedIndex].stake,
        pack: MULAN_PURCHASE_DOCUMENTS.pack,
        declarations: MULAN_PURCHASE_DOCUMENTS.declarations,
      }
    : null
  const [documents, setDocuments] = useState<CompiledDocs | null>(previewDocuments)
  const [documentsState, setDocumentsState] = useState<'idle' | 'loading' | 'ready' | 'error'>(
    previewMode ? 'ready' : 'idle',
  )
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
      if (snapshot && signaturesMatch(snapshot.signature, account.kycVerifiedName ?? '')) {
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
    if (stage !== 'accept' && stage !== 'pay') return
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
    const stake = previewMode
      ? preview.quotes[selectedIndex]?.stake
      : quoteState.quote?.stake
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
  }, [preview.quotes, previewMode, quoteState.quote, selectedIndex])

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
          campaignEndDate: serverQuote.endDate,
          distributionSchedule: preview.offer.distributionSchedule,
          syndicateSize: preview.offer.syndicateSize,
        }
      : null
  const ladder = previewMode ? preview.quotes.map((option) => option.stake) : quoteState.ladder

  const quote: StakeQuote = stakeQuote ?? preview.quotes[selectedIndex]
  const displayedOffer = resolvedOffer ?? preview.offer
  const remainingLeaseMonths = monthsRemainingInLease(displayedOffer.campaignEndDate)
  // The live flow has nothing to show until the engine quote lands. The sheet
  // stays open and owns the whole viewport while it does.
  const quoteUnavailable = isLiveFlow && (!stakeQuote || !resolvedOffer) && !previewMode
  const quoteFailed = quoteUnavailable && quoteState.status === 'error' && quoteState.message !== null
  const stage = currentStage(view)

  useEffect(() => {
    if (stage !== 'accept') setDocumentPaneOpen(false)
  }, [stage])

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
    if (quoteUnavailable) {
      // No quote, no offer, no action.
      return null
    }
    if (stage === 'terms') {
      return {
        label: signedIn ? step1Copy.signedInAction : step1Copy.signedOutAction,
        onClick: handleReviewAndSign,
        href: null,
        disabled: false,
      }
    }
    if (stage === 'kyc') {
      if (kycState === 'required') {
        return { label: step2Copy.startAction, onClick: startIdentity, href: null, disabled: identityBusy }
      }
      if (kycState === 'verification-pending') {
        return {
          label: step2Copy.checkStatusAction,
          onClick: startIdentity,
          href: null,
          disabled: identityBusy,
        }
      }
      if (kycState === 'failed') {
        return {
          label: purchaseShellCopy.returnToMarketplace,
          onClick: null,
          href: '/marketplace',
          disabled: false,
        }
      }
      if (!nameReady) {
        return {
          label: purchaseShellCopy.rerunIdentity,
          onClick: startIdentity,
          href: null,
          disabled: identityBusy,
        }
      }
      return {
        label: step2Copy.continueAction(confirmedFullName),
        onClick: () => setView('accept'),
        href: null,
        disabled: !identityConfirmed,
      }
    }
    if (stage === 'accept') {
      if (!nameReady) {
        return {
          label: purchaseShellCopy.identityRequiredAction,
          onClick: () => setView('kyc'),
          href: null,
          disabled: false,
        }
      }
      return {
        label: legalComplete ? step3Copy.continueToPayment : step3Copy.acceptAndContinue,
        onClick: () => setView('pay'),
        href: null,
        disabled: !legalComplete,
      }
    }
    if (stage === 'pay') {
      const payReady = signatureReady && documentSigned()
      const recovering = checkoutFailed || checkoutStalled || paymentState !== 'ready'
      if (checkoutBusy) {
        return {
          label: step4Copy.openingAction,
          onClick: null,
          href: null,
          disabled: true,
        }
      }
      if (recovering) {
        return {
          label: step4Copy.retryAction,
          onClick: () => {
            if (previewMode) {
              setView('pay')
              return
            }
            setCheckoutStalled(false)
            void startCheckout({ force: true })
          },
          href: null,
          disabled: !payReady,
        }
      }
      return {
        label: step4Copy.payAction(formatMoney(quote.initialNzd)),
        onClick: previewMode ? () => setView('confirming') : () => void startCheckout(),
        href: null,
        disabled: !payReady,
      }
    }
    if (stage === 'confirm') {
      // A payment that has not settled never claims ownership. Complete state
      // renders its ranked pair through footerSlot.
      if (step5State === 'exception') {
        return { label: step5Copy.marketplaceAction, onClick: null, href: '/marketplace', disabled: false }
      }
      if (step5State === 'complete') {
        return null
      }
      return {
        label: step5Copy.refreshAction,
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
    return { label: purchaseShellCopy.contactSupport, onClick: null, href: 'mailto:info@evolutionstables.nz', disabled: false }
  })()

  const Shell = presentation === 'modal' ? 'div' : 'main'
  const shellClass =
    presentation === 'modal'
      ? 'relative flex min-h-0 flex-1 flex-col overflow-hidden bg-surface text-ink'
      : 'relative mx-auto mt-28 flex h-[calc(100dvh-7rem)] w-full max-w-[512px] flex-col overflow-hidden bg-surface text-ink'
  const horsePath = `/marketplace/${preview.horse.slug}`
  const signOutNext =
    presentation === 'modal'
      ? horsePath
      : `/marketplace/${preview.horse.slug}/invest?view=${view}&stake=${quote.stake}`
  const closeHref = presentation === 'modal' ? null : horsePath
  const backHref =
    presentation === 'modal' ? null : stage === 'terms' || stage === 'confirm' ? horsePath : null

  // One back control: Steps 2–4 return to the previous step, the first and
  // last steps leave the flow.
  function goBack() {
    if (stage === 'accept') {
      setView('kyc')
      return
    }
    if (stage === 'kyc') {
      setView('terms')
      return
    }
    if (stage === 'pay') {
      setView('accept')
      return
    }
    onRequestClose?.()
  }

  const packVersion = documents?.pack.version ?? preview.legal.packVersion ?? null
  const finePrint =
    stage === 'terms' ? (
      <p className="mt-2 text-center text-micro font-light leading-body text-ink">
        {step1Copy.reviewAfterIdentity}
      </p>
    ) : stage === 'confirm' || stage === 'kyc' ? null : stage === 'accept' ? (
      <p className="mt-2 text-center text-micro font-light leading-body text-muted-foreground">
        {step3Copy.faqPrompt}{' '}
        <a
          href="/marketplace#ownership-faq"
          target="_blank"
          rel="noreferrer"
          className="text-heading underline underline-offset-2 transition-colors duration-hover hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
        >
          {step3Copy.faqAction} ↗
        </a>
      </p>
    ) : packVersion === null ? null : (
      <p className="mt-2 text-center text-micro font-light leading-body text-ink">
        {step4Copy.legalAccepted(packVersion)}
      </p>
    )

  const completedOwnership =
    stage === 'confirm' && step5State === 'complete'
      ? previewMode
        ? PREVIEW_OWNERSHIP
        : ownership
      : null
  const progressState =
    stage === 'confirm'
      ? step5State === 'complete' && completedOwnership === null
        ? 'confirming'
        : step5State
      : undefined

  const footerSlot =
    completedOwnership !== null ? (
      <Step5CompletionActions />
    ) : null

  const sheetHeader = (
    <SheetHeader
      stage={stage}
      title={preview.horse.legalName}
      signedIn={signedIn}
      signOutNext={signOutNext}
      onBack={goBack}
      backHref={backHref}
      onClose={() => onRequestClose?.()}
      closeHref={closeHref}
      finalState={progressState}
      overlay={!documentPaneOpen}
    />
  )

  return (
    <Shell className={shellClass}>
      {documentPaneOpen ? sheetHeader : null}

      <div
        data-purchase-pane=""
        data-document-open={documentPaneOpen ? 'true' : undefined}
        className={`flex min-h-0 flex-1 flex-col ${
          documentPaneOpen ? 'overflow-hidden px-4 py-4 sm:px-6' : 'overflow-y-auto'
        }`}
      >
        {!documentPaneOpen ? sheetHeader : null}

        <div
          className={
            documentPaneOpen
              ? 'flex min-h-0 flex-1 flex-col'
              : 'flex flex-1 flex-col px-4 pt-4 pb-36 sm:px-6'
          }
        >
        {previewMode ? (
          <div className="mb-4 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-raised p-4">
            <label htmlFor="preview-state" className="label-eyebrow text-muted-foreground">
              Preview state
            </label>
            <select
              id="preview-state"
              value={view}
              onChange={(event) => setView(event.target.value as PurchasePreviewState)}
              className="min-h-11 rounded-sm border border-border bg-surface px-3 text-body-small text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              <option value="terms">1 · Terms</option>
              <option value="kyc">2 · Identity verification</option>
              <option value="kyc-pending">2 · KYC pending</option>
              <option value="kyc-verified">2 · KYC verified</option>
              <option value="kyc-failed">2 · KYC failed</option>
              <option value="accept">3 · Terms &amp; Conditions</option>
              <option value="pay">4 · Payment</option>
              <option value="payment-declined">4 · Payment declined</option>
              <option value="payment-cancelled">4 · Payment cancelled</option>
              <option value="confirming">5 · Confirming</option>
              <option value="complete">5 · Complete</option>
              <option value="exception">5 · Exception</option>
            </select>
          </div>
        ) : null}

        {quoteUnavailable ? (
          <div className="rounded-lg border border-border bg-raised p-5" aria-live="polite">
            {quoteFailed ? (
              <>
                <span className="inline-flex size-11 items-center justify-center rounded-pill border border-destructive/40 text-destructive">
                  <AlertIcon />
                </span>
                <h2 className="mt-4 text-card-heading font-light leading-heading text-heading">
                  {purchaseShellCopy.quoteErrorHeading}
                </h2>
                <p className="mt-3 text-body-small font-light leading-body text-ink">
                  {quoteState.message}
                </p>
                <button
                  type="button"
                  onClick={retryQuote}
                  disabled={quoteState.updating}
                  className={`${ACTION_CLASS} mt-6 w-auto`}
                >
                  {purchaseShellCopy.quoteRetry}
                  <ArrowIcon />
                </button>
              </>
            ) : (
              <>
                <span className="inline-flex size-11 items-center justify-center rounded-pill border border-border text-muted-foreground">
                  <ClockIcon />
                </span>
                <h2 className="mt-4 text-card-heading font-light leading-heading text-heading">
                  {purchaseShellCopy.loadingHeading}
                </h2>
                <p className="mt-3 text-body-small font-light leading-body text-ink">
                  {purchaseShellCopy.loadingBody}
                </p>
              </>
            )}
          </div>
        ) : (
          <div
            key={stage}
            className={
              documentPaneOpen
                ? 'flex min-h-0 flex-1 flex-col transition duration-step ease-enter starting:translate-y-1.5 starting:opacity-0'
                : 'flex flex-1 flex-col transition duration-step ease-enter starting:translate-y-1.5 starting:opacity-0'
            }
          >
            {stage === 'terms' ? (
              <Step1Terms
                ladder={ladder}
                offer={displayedOffer}
                selectedStake={quote.stake}
                quote={quote}
                remainingLeaseMonths={remainingLeaseMonths}
                stakeUpdating={quoteState.updating}
                onSelectStake={selectStake}
              />
            ) : null}

        {(stage === 'accept' || stage === 'kyc') ? (
              <div
                data-purchase-stage-stack=""
                className={documentPaneOpen ? 'flex min-h-0 flex-1 flex-col' : 'flex flex-1 flex-col'}
              >
                {stage === 'accept' ? (
                  nameReady ? (
                    documentsState === 'ready' && documents !== null ? (
                      <Step3Documents
                        horse={preview.horse}
                        offer={displayedOffer}
                        quote={quote}
                        remainingLeaseMonths={remainingLeaseMonths}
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
                        onDocumentOpenChange={setDocumentPaneOpen}
                        legalName={confirmedFullName}
                      />
                    ) : (
                      <section className="rounded-lg border border-border bg-surface p-5">
                        <h2 className="text-card-heading font-medium text-heading">
                          {purchaseShellCopy.compilingHeading}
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
                            {purchaseShellCopy.compilingBody}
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
                        {purchaseShellCopy.identityRequiredHeading}
                      </h2>
                      <p className="mt-3 text-body-small font-light leading-body text-ink">
                        {purchaseShellCopy.identityRequiredBody}
                      </p>
                    </section>
                  )
                ) : null}

                {stage === 'kyc' ? (
                  <Step2Kyc
                    kycState={kycState}
                    verificationUrl={identitySession?.url ?? null}
                    verificationSessionId={identitySession?.sessionId ?? null}
                    documentsMessage={documentsMessage}
                    legalName={previewMode ? confirmedFullName : account?.kycVerifiedName ?? null}
                    failureNotified={previewMode || Boolean(account?.kycFailureNotifiedAt)}
                    identityConfirmed={identityConfirmed}
                    onIdentityConfirmed={setIdentityConfirmed}
                  />
                ) : null}
              </div>
            ) : null}

            {stage === 'pay' ? (
              <Step4Checkout
                offer={resolvedOffer ?? preview.offer}
                quote={quote}
                paymentState={paymentState}
                checkoutFailed={!previewMode && checkoutFailed}
                checkoutBusy={checkoutBusy}
                stalled={checkoutStalled}
                checkoutUrl={checkoutUrl}
              />
            ) : null}

            {stage === 'confirm' ? (
              <Step5Confirm
                state={step5State}
                sessionId={sessionId}
                sale={completedOwnership}
                statusRefreshFailed={statusRefreshFailed}
                horseName={preview.horse.legalName}
                trainer={preview.horse.trainer || null}
              />
            ) : null}
        </div>
        )}
        </div>
      </div>

      <SheetFooter action={action} footerSlot={footerSlot} overlay={!documentPaneOpen}>
        {finePrint}
      </SheetFooter>
    </Shell>
  )
}
