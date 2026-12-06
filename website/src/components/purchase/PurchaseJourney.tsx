'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import {
  BUY_FLOW_SA_DECLARATIONS,
  type EnginePurchaseQuote,
} from '../../lib/engineClient'
import { KYC_PENDING, kycView, type KycStatus as AccountKycSummary } from '../../lib/kycStatus'
import {
  PURCHASE_STAGES,
  type PurchasePreview,
  type PurchasePreviewState,
  type PurchaseStage,
  type StakeQuote,
} from '../../lib/purchasePreview'
import { purchaseNameBlockReason } from '../../lib/nameConfirmation'
import StatusBadge from '../StatusBadge'
import NameConfirmation from './NameConfirmation'
import { signOutAction } from '../../app/login/actions'

export type ServerQuote = EnginePurchaseQuote & { refundSentence: string }

type QuoteState = {
  status: 'loading' | 'ready' | 'error'
  quote: ServerQuote | null
  ladder: number[]
  message: string | null
  updating: boolean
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

function stakeEquals(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.005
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
  stake: number
  pdsHash: string
  saHash: string
  pdsRead: boolean
  saRead: boolean
  pdsAccepted: boolean
  saAccepted: boolean
  declarations: string[]
  signature: string
}

const ACCEPTANCE_STORAGE_PREFIX = 'purchase-acceptance'

function acceptanceStorageKey(dslId: string): string {
  return `${ACCEPTANCE_STORAGE_PREFIX}:${dslId}`
}

function saveAcceptanceSnapshot(snapshot: AcceptanceSnapshot | null, dslId: string) {
  try {
    if (snapshot === null) {
      window.sessionStorage.removeItem(acceptanceStorageKey(dslId))
      return
    }
    window.sessionStorage.setItem(acceptanceStorageKey(dslId), JSON.stringify(snapshot))
  } catch {
    // Storage unavailable (private mode); acceptance stays in memory only.
  }
}

function readAcceptanceSnapshot(
  dslId: string,
  matching: { stake: number; pdsHash: string; saHash: string },
): AcceptanceSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(acceptanceStorageKey(dslId))
    if (raw === null) return null
    const parsed = JSON.parse(raw) as Partial<AcceptanceSnapshot>
    if (
      parsed.dslId !== dslId ||
      !Number.isFinite(parsed.stake) ||
      Math.abs((parsed.stake ?? Number.NaN) - matching.stake) >= 0.005 ||
      parsed.pdsHash !== matching.pdsHash ||
      parsed.saHash !== matching.saHash
    ) {
      // Stale snapshot: a different stake or recompiled documents remove it.
      window.sessionStorage.removeItem(acceptanceStorageKey(dslId))
      return null
    }
    return {
      dslId: parsed.dslId as string,
      stake: parsed.stake as number,
      pdsHash: parsed.pdsHash as string,
      saHash: parsed.saHash as string,
      pdsRead: parsed.pdsRead === true,
      saRead: parsed.saRead === true,
      pdsAccepted: parsed.pdsAccepted === true,
      saAccepted: parsed.saAccepted === true,
      declarations: Array.isArray(parsed.declarations)
        ? parsed.declarations.filter((item): item is string => typeof item === 'string')
        : [],
      signature: typeof parsed.signature === 'string' ? parsed.signature : '',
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
  signedIn?: boolean
  accountSummary?: PurchaseAccountSummary | null
  previewMode?: boolean
  presentation?: 'page' | 'modal'
  onRequestClose?: () => void
}

const ACTION_CLASS =
  'label-action inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-heading px-6 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

const SECONDARY_CLASS =
  'label-action inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-border/60 px-5 py-3 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

function ArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="m4 10 4 4 8-9" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <rect x="4" y="8" width="12" height="9" rx="2" />
      <path strokeLinecap="round" d="M7 8V6a3 3 0 0 1 6 0v2" />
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

function AlertIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 3 18 17H2L10 3Z" />
      <path strokeLinecap="round" d="M10 8v4" />
      <circle cx="10" cy="14.5" r=".6" fill="currentColor" stroke="none" />
    </svg>
  )
}

function formatStake(value: number): string {
  return `${Number.isInteger(value) ? String(value) : String(value)}%`
}

function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    maximumFractionDigits: 0,
  }).format(value)
}

function currentStage(view: PurchasePreviewState): PurchaseStage | 'return' {
  if (view === 'terms') return 'terms'
  if (view === 'pay' || view === 'payment-declined' || view === 'payment-cancelled') return 'pay'
  if (view === 'confirming' || view === 'complete' || view === 'exception') return 'return'
  return 'verify'
}

function currentKyc(view: PurchasePreviewState): 'verified' | 'required' | 'verification-pending' | 'failed' {
  if (view === 'kyc-pending') return 'verification-pending'
  if (view === 'kyc-failed') return 'failed'
  if (view === 'pay' || view === 'payment-declined' || view === 'payment-cancelled') return 'verified'
  return 'required'
}

function currentPayment(view: PurchasePreviewState): 'ready' | 'declined' | 'cancelled' {
  if (view === 'payment-declined') return 'declined'
  if (view === 'payment-cancelled') return 'cancelled'
  return 'ready'
}

function purchaseResult(view: PurchasePreviewState): 'confirming' | 'complete' | 'exception' | null {
  if (view === 'confirming') return 'confirming'
  if (view === 'complete') return 'complete'
  if (view === 'exception') return 'exception'
  return null
}

function StageProgress({ stage }: { stage: PurchaseStage | 'return' }) {
  const activeIndex = stage === 'return' ? PURCHASE_STAGES.length : PURCHASE_STAGES.indexOf(stage)
  const labels = ['Invest', 'Verify & sign', 'Pay'] as const

  return (
    <ol className="flex flex-wrap items-center gap-x-6 gap-y-3" aria-label="Purchase progress">
      {PURCHASE_STAGES.map((item, index) => {
        const complete = index < activeIndex
        const active = index === activeIndex
        return (
          <li
            key={item}
            aria-current={active ? 'step' : undefined}
            className="flex min-h-11 items-center gap-2"
          >
            <span
              className={[
                'flex size-6 items-center justify-center rounded-pill border text-micro font-medium',
                complete
                  ? 'border-edge text-heading'
                  : active
                    ? 'border-gold text-gold'
                    : 'border-border text-muted-foreground',
              ].join(' ')}
              aria-hidden="true"
            >
              {complete ? <CheckIcon /> : index + 1}
            </span>
            <span className={active ? 'label-action text-heading' : 'label-action text-muted-foreground'}>
              {labels[index]}
            </span>
          </li>
        )
      })}
    </ol>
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
  stage: PurchaseStage | 'return'
}) {
  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-raised">
        {heroUrl ? (
          <Image
            src={heroUrl}
            alt={preview.horse.legalName}
            fill
            sizes="(max-width: 1024px) 100vw, 340px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-end p-5">
            <p className="text-card-heading font-light text-heading">{preview.horse.legalName}</p>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-card-heading font-light leading-heading text-heading">{preview.horse.legalName}</p>
          <p className="mt-1 text-body-small font-light text-muted-foreground">
            Barn name {preview.horse.barnName} · {preview.horse.trainer}
          </p>
        </div>
        <StatusBadge status="available" />
      </div>

      <dl className="mt-6 space-y-4 border-y border-border py-5">
        <div className="flex items-end justify-between gap-6">
          <dt className="label-spec text-muted-foreground">Your stake</dt>
          <dd className="font-mono text-card-heading font-medium text-heading">{formatStake(quote.stake)}</dd>
        </div>
        <div className="flex items-end justify-between gap-6">
          <dt className="label-spec text-muted-foreground">Due today</dt>
          <dd className="font-mono text-section-heading font-light leading-none tracking-tight text-heading">
            {formatMoney(quote.initialNzd)}
          </dd>
        </div>
        <div className="flex items-end justify-between gap-6">
          <dt className="label-spec text-muted-foreground">Monthly</dt>
          <dd className="font-mono text-body font-medium text-heading">{formatMoney(quote.monthlyNzd)}</dd>
        </div>
        <div className="flex items-end justify-between gap-6">
          <dt className="label-spec text-muted-foreground">Investor split</dt>
          <dd className="font-mono text-body font-medium text-heading">{offer.investorSplit}%</dd>
        </div>
        <div className="flex items-end justify-between gap-6">
          <dt className="label-spec text-muted-foreground">Campaign end</dt>
          <dd className="font-mono text-body font-medium text-heading">{offer.campaignEnd}</dd>
        </div>
      </dl>

      <p className="mt-5 text-body-small font-light leading-body text-muted-foreground">
        {stage === 'return'
          ? 'The final holding appears only after the payment and sale record agree.'
          : `${formatStake(offer.remainingStake)} remains available. Your stake is reserved when checkout opens, not when it is selected.`}
      </p>
    </div>
  )
}

function TermsStep({
  ladder,
  offer,
  refundSentence,
  selectedStake,
  quote,
  stakeUpdating,
  onSelectStake,
}: {
  ladder: number[]
  offer: PurchasePreview['offer']
  refundSentence: string
  selectedStake: number
  quote: StakeQuote
  stakeUpdating: boolean
  onSelectStake: (index: number) => void
}) {
  const lastIndex = ladder.length - 1
  const currentIndex = Math.max(
    0,
    ladder.findIndex((value) => stakeEquals(value, selectedStake)),
  )
  const quickPicks = [...new Set([0, 1, Math.min(4, lastIndex), lastIndex])]

  function go(index: number) {
    onSelectStake(index)
  }

  return (
    <section className="rounded-lg border border-border bg-surface p-6 md:p-8" aria-labelledby="investment-terms-heading">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-xl">
          <h2 id="investment-terms-heading" className="text-section-heading font-light leading-display tracking-display text-heading">
            Choose the size of your commitment
          </h2>
          <p className="mt-5 text-body-small font-light leading-body text-ink">
            The rate is fixed per 1% of the horse. Your monthly amount and initial payment move with the stake.
          </p>
        </div>
        <p className="label-spec text-muted-foreground">
          {formatStake(offer.minimumStake)} minimum · {formatStake(offer.step)} steps
        </p>
      </div>

      <div className="mt-10 flex items-center justify-between gap-5 border-y border-border py-7">
        <button
          type="button"
          onClick={() => go(Math.max(0, currentIndex - 1))}
          disabled={stakeUpdating || currentIndex === 0}
          className="flex size-11 items-center justify-center rounded-pill border border-border/60 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:opacity-45"
          aria-label="Decrease stake"
        >
          −
        </button>
        <div className="text-center" aria-live="polite">
          <p className="font-mono text-display font-light leading-none tracking-display text-heading">{formatStake(selectedStake)}</p>
          <p className="mt-3 text-body-small font-light text-muted-foreground">{stakeUpdating ? 'Updating quote…' : 'of the horse'}</p>
        </div>
        <button
          type="button"
          onClick={() => go(Math.min(lastIndex, currentIndex + 1))}
          disabled={stakeUpdating || currentIndex === lastIndex}
          className="flex size-11 items-center justify-center rounded-pill border border-border/60 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:opacity-45"
          aria-label="Increase stake"
        >
          +
        </button>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" aria-label="Quick stake choices">
        {quickPicks.filter((index) => index >= 0 && index < ladder.length).map((index) => {
          const option = ladder[index]
          const selected = stakeEquals(option, selectedStake)
          return (
            <button
              key={option}
              type="button"
              onClick={() => go(index)}
              aria-pressed={selected}
              disabled={stakeUpdating}
              className={[
                'label-spec min-h-11 rounded-pill border px-4 transition-colors duration-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge',
                selected
                  ? 'border-gold bg-raised text-gold'
                  : 'border-border text-muted-foreground hover:border-edge hover:text-heading',
              ].join(' ')}
            >
              {formatStake(option)}
            </button>
          )
        })}
      </div>

      <dl className="mt-10 divide-y divide-border">
        {offer.retailPerPercentMonth !== undefined ? (
          <div className="flex items-end justify-between gap-6 py-4 first:pt-0">
            <dt className="label-spec text-muted-foreground">Retail rate</dt>
            <dd className="font-mono text-body font-medium text-heading">
              {formatMoney(offer.retailPerPercentMonth)}
              <span className="ml-2 text-body-small font-normal text-muted-foreground">per 1% / month</span>
            </dd>
          </div>
        ) : null}
        <div className="flex items-end justify-between gap-6 py-4 first:pt-0">
          <dt className="label-spec text-muted-foreground">Initial payment</dt>
          <dd className="text-right">
            <p className="font-mono text-card-heading font-medium text-heading">{formatMoney(quote.initialNzd)}</p>
            <p className="mt-1 text-micro font-light text-muted-foreground">Three-month deposit reserve plus two months prepaid</p>
          </dd>
        </div>
        <div className="flex items-end justify-between gap-6 py-4">
          <dt className="label-spec text-muted-foreground">Monthly from month three</dt>
          <dd className="font-mono text-card-heading font-medium text-heading">{formatMoney(quote.monthlyNzd)}</dd>
        </div>
        <div className="flex items-end justify-between gap-6 py-4">
          <dt className="label-spec text-muted-foreground">Your share of gross stakes</dt>
          <dd className="font-mono text-card-heading font-medium text-heading">{offer.investorSplit}%</dd>
        </div>
      </dl>

      <p className="mt-8 max-w-2xl text-body-small font-light leading-body text-ink">{refundSentence}</p>
    </section>
  )
}

function ScrollTrackedDoc({
  heading,
  versionLabel,
  hash,
  markdown,
  read,
  onRead,
}: {
  heading: string
  versionLabel: string
  hash: string
  markdown: string
  read: boolean
  onRead: (value: boolean) => void
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)

  const measure = useCallback(() => {
    const element = containerRef.current
    if (element === null) return
    if (element.scrollHeight <= element.clientHeight + 4) {
      setProgress(1)
      if (!read) onRead(true)
      return
    }
    const remaining = element.scrollHeight - element.scrollTop - element.clientHeight
    setProgress(Math.min(1, Math.max(0, 1 - remaining / element.scrollHeight)))
    if (remaining <= 4 && !read) onRead(true)
  }, [onRead, read])

  useEffect(() => {
    if (!open) return
    measure()
    const element = containerRef.current
    element?.addEventListener('scroll', measure, { passive: true })
    return () => element?.removeEventListener('scroll', measure)
  }, [markdown, measure, open])

  const readLabel = read ? 'Read' : `${Math.round(progress * 100)}% read`

  return (
    <details
      className="group border-t border-border py-4 first:border-t-0"
      open={open}
      onToggle={(event) => setOpen((event.currentTarget as HTMLDetailsElement).open)}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge">
        <span>
          <span className="block text-body font-medium text-heading">{heading}</span>
          <span className="mt-1 block label-spec text-muted-foreground">Version {versionLabel}</span>
        </span>
        <span className="label-action text-gold group-open:hidden">Review</span>
        <span className="label-action hidden text-muted-foreground group-open:inline">{readLabel}</span>
      </summary>
      <div ref={containerRef} className="legal-doc mt-4 max-h-[26rem] overflow-y-auto rounded-sm border border-legal-border bg-legal-surface p-5 text-legal-ink">
        <p className="text-body font-medium">Complete document</p>
        <p className="mt-1 font-mono text-micro break-all">SHA-256: {hash}</p>
        <div className="mt-4 text-body-small whitespace-pre-wrap">{markdown}</div>
      </div>
    </details>
  )
}

function VerifyStep({
  kycState,
  identityBusy,
  legalComplete,
  startIdentity,
  recheckIdentity,
  documents,
  documentsState,
  documentsMessage,
  pdsRead,
  pdsAccepted,
  saRead,
  saAccepted,
  declarationsAccepted,
  typedSignature,
  signatureReady,
  retryDocuments,
  setPdsRead,
  setPdsAccepted,
  setSaRead,
  setSaAccepted,
  toggleDeclaration,
  setTypedSignature,
}: {
  kycState: 'verified' | 'required' | 'verification-pending' | 'failed'
  identityBusy: boolean
  legalComplete: boolean
  startIdentity: () => void
  recheckIdentity: () => void
  documents: CompiledDocs | null
  documentsState: 'idle' | 'loading' | 'ready' | 'error'
  documentsMessage: string | null
  pdsRead: boolean
  pdsAccepted: boolean
  saRead: boolean
  saAccepted: boolean
  declarationsAccepted: readonly string[]
  typedSignature: string
  signatureReady: boolean
  retryDocuments: () => void
  setPdsRead: (value: boolean) => void
  setPdsAccepted: (value: boolean) => void
  setSaRead: (value: boolean) => void
  setSaAccepted: (value: boolean) => void
  toggleDeclaration: (declaration: string) => void
  setTypedSignature: (value: string) => void
}) {
  const signatureId = useId()

  function toggle(declaration: string) {
    toggleDeclaration(declaration)
  }

  if (documentsState !== 'ready' || documents === null) {
    const failed = documentsState === 'error'
    return (
      <section className="rounded-lg border border-border bg-surface p-6 md:p-8" aria-labelledby="verify-sign-heading">
        <h2 id="verify-sign-heading" className="text-section-heading font-light leading-display tracking-display text-heading">
          Review the pack and verify your identity
        </h2>
        <div className="mt-8 rounded-sm border border-border bg-raised p-6" aria-live="polite">
          {failed ? (
            <div className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3" role="alert">
              <p className="text-body-small font-medium text-destructive">{documentsMessage}</p>
            </div>
          ) : (
            <p className="flex items-center gap-3 text-body-small font-light text-muted-foreground">
              <ClockIcon />
              The engine is compiling the Investor Pack for your stake…
            </p>
          )}
        </div>
        {failed ? (
          <button type="button" onClick={retryDocuments} className={`${SECONDARY_CLASS} mt-6 w-auto`}>
            Try the pack again
            <ArrowIcon />
          </button>
        ) : null}
      </section>
    )
  }

  const versionLabel = documents.pack.version

  return (
    <section className="rounded-lg border border-border bg-surface p-6 md:p-8" aria-labelledby="verify-sign-heading">
      <h2 id="verify-sign-heading" className="text-section-heading font-light leading-display tracking-display text-heading">
        Review the pack and verify your identity
      </h2>
      <p className="mt-5 max-w-2xl text-body-small font-light leading-body text-ink">
        The legal pack is tied to your selected stake and the published offer. Identity is required before payment.
      </p>

      <div className="mt-9">
        <ScrollTrackedDoc
          heading="Product Disclosure Statement"
          versionLabel={versionLabel}
          hash={documents.pack.pds.hash}
          markdown={documents.pack.pds.markdown}
          read={pdsRead}
          onRead={setPdsRead}
        />
        <ScrollTrackedDoc
          heading="Syndicate Agreement"
          versionLabel={versionLabel}
          hash={documents.pack.sa.hash}
          markdown={documents.pack.sa.markdown}
          read={saRead}
          onRead={setSaRead}
        />
      </div>

      <fieldset className="mt-8 space-y-4 border-t border-border pt-7">
        <legend className="text-card-heading font-light text-heading">Acceptance</legend>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={pdsAccepted}
            disabled={!pdsRead}
            onChange={(event) => setPdsAccepted(event.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          />
          <span className="text-body-small font-light leading-body text-ink">
            I have read and accept the Product Disclosure Statement.
          </span>
        </label>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={saAccepted}
            disabled={!saRead}
            onChange={(event) => setSaAccepted(event.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          />
          <span className="text-body-small font-light leading-body text-ink">
            I have read and accept the Syndicate Agreement.
          </span>
        </label>
        {!pdsRead || !saRead ? (
          <p className="text-micro font-light leading-body text-muted-foreground">
            Both boxes unlock after their document reaches the end.
          </p>
        ) : null}
      </fieldset>

      <details className="mt-6 border-t border-border pt-6">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge">
          <span className="text-body font-medium text-heading">Statutory declarations</span>
          <span className="label-spec text-muted-foreground">
            {declarationsAccepted.length} of {BUY_FLOW_SA_DECLARATIONS.length}
          </span>
        </summary>
        <div className="mt-4 space-y-2">
          {BUY_FLOW_SA_DECLARATIONS.map((declaration) => (
            <label key={declaration} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-sm px-2 py-2">
              <input
                type="checkbox"
                checked={declarationsAccepted.includes(declaration)}
                onChange={() => toggle(declaration)}
                className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
              />
              <span className="text-body-small font-light leading-body text-ink">{declaration}</span>
            </label>
          ))}
        </div>
      </details>

      <div className="mt-7 border-t border-border pt-7">
        <label htmlFor={signatureId} className="text-body font-medium text-heading">
          Type your full legal name to sign
        </label>
        <input
          id={signatureId}
          value={typedSignature}
          onChange={(event) => setTypedSignature(event.target.value)}
          placeholder="Full legal name"
          autoComplete="name"
          className="mt-3 min-h-11 w-full rounded-sm border border-border bg-raised px-4 text-body text-heading outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
        />
        <p className="mt-3 text-micro font-light leading-body text-muted-foreground">
          Your signature must match your confirmed legal name
          {signatureReady ? '' : ' — it does not match yet'}.
        </p>
      </div>

      <div className="mt-8 border-t border-border pt-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-xl">
            <h3 className="text-card-heading font-medium text-heading">Identity verification</h3>
            <p className="mt-2 text-body-small font-light leading-body text-ink">
              Identity confirms your identity once. Your legal acceptance remains attached if you leave and return.
            </p>
          </div>
        </div>
        {kycState === 'verification-pending' ? (
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            Verification is in progress. You can safely leave this page and return when Stripe has completed the check, then use Check status.
          </p>
        ) : null}
        {kycState === 'failed' ? (
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            We could not verify your identity automatically. An operator resolves this manually; use Check status after the review.
          </p>
        ) : null}
        {kycState === 'verified' ? (
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            Your identity is verified. You can continue to the payment summary.
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-3">
          {kycState === 'required' ? (
            <button
              type="button"
              onClick={startIdentity}
              disabled={identityBusy || !legalComplete}
              className={SECONDARY_CLASS}
            >
              {identityBusy ? 'Starting identity…' : 'Start identity verification'}
              <ArrowIcon />
            </button>
          ) : null}
          {kycState === 'verification-pending' || kycState === 'failed' ? (
            <button
              type="button"
              onClick={recheckIdentity}
              disabled={identityBusy}
              className={SECONDARY_CLASS}
            >
              {identityBusy ? 'Checking…' : 'Check status'}
              <ArrowIcon />
            </button>
          ) : null}
          {kycState === 'verified' ? (
            <span className="inline-flex min-h-11 items-center gap-2 text-body-small font-medium text-heading">
              <CheckIcon /> Identity complete
            </span>
          ) : null}
        </div>
        {documentsMessage !== null && kycState !== 'verification-pending' && kycState !== 'failed' ? (
          <div className="mt-4 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3" role="alert">
            <p className="text-body-small font-medium text-destructive">{documentsMessage}</p>
          </div>
        ) : null}
      </div>
    </section>
  )
}

function PayStep({
  offer,
  quote,
  refundSentence,
  paymentState,
  checkoutMessage,
}: {
  offer: PurchasePreview['offer']
  quote: StakeQuote
  refundSentence: string
  paymentState: 'ready' | 'declined' | 'cancelled'
  checkoutMessage?: string | null
}) {
  return (
    <section className="rounded-lg border border-border bg-surface p-6 md:p-8" aria-labelledby="payment-heading">
      <h2 id="payment-heading" className="text-section-heading font-light leading-display tracking-display text-heading">
        Pay the initial amount
      </h2>
      <p className="mt-5 max-w-2xl text-body-small font-light leading-body text-ink">
        Payment opens in Stripe&apos;s hosted checkout. Your selected stake is reserved while the session is open.
      </p>

      {checkoutMessage !== null && checkoutMessage !== '' ? (
        <div className="mt-7 rounded-sm border border-destructive/40 bg-destructive/10 p-4" role="alert">
          <p className="text-body font-medium text-destructive">
            <span className="inline-flex items-center gap-2"><AlertIcon />Checkout could not open</span>
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">{checkoutMessage}</p>
        </div>
      ) : null}

      {paymentState !== 'ready' ? (
        <div className="mt-7 rounded-sm border border-destructive/40 bg-destructive/10 p-4" role="alert">
          <p className="flex items-center gap-2 text-body font-medium text-destructive">
            <AlertIcon />
            {paymentState === 'declined' ? 'Payment was declined' : 'Checkout was cancelled'}
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            {paymentState === 'declined'
              ? 'Your card provider did not approve the payment. Try another payment method when you are ready.'
              : 'No payment was taken. Your stake reservation returns when the checkout session expires.'}
          </p>
        </div>
      ) : null}

      <dl className="mt-9 divide-y divide-border">
        <div className="flex items-end justify-between gap-6 py-4 first:pt-0">
          <dt className="label-spec text-muted-foreground">Stake</dt>
          <dd className="font-mono text-body font-medium text-heading">{formatStake(quote.stake)}</dd>
        </div>
        <div className="flex items-end justify-between gap-6 py-4">
          <dt className="label-spec text-muted-foreground">Initial payment</dt>
          <dd className="font-mono text-section-heading font-light leading-none tracking-tight text-heading">
            {formatMoney(quote.initialNzd)}
          </dd>
        </div>
        <div className="flex items-end justify-between gap-6 py-4">
          <dt className="label-spec text-muted-foreground">Monthly from month three</dt>
          <dd className="font-mono text-body font-medium text-heading">{formatMoney(quote.monthlyNzd)}</dd>
        </div>
        <div className="flex items-end justify-between gap-6 py-4">
          <dt className="label-spec text-muted-foreground">Campaign end</dt>
          <dd className="font-mono text-body font-medium text-heading">{offer.campaignEnd}</dd>
        </div>
        <div className="flex items-end justify-between gap-6 py-4">
          <dt className="label-spec text-muted-foreground">Investor split</dt>
          <dd className="font-mono text-body font-medium text-heading">{offer.investorSplit}%</dd>
        </div>
      </dl>

      <p className="mt-7 max-w-2xl text-body-small font-light leading-body text-ink">{refundSentence}</p>

      <div className="mt-8 flex items-start gap-3 border-t border-border pt-6">
        <span className="mt-0.5 text-muted-foreground"><LockIcon /></span>
        <p className="max-w-2xl text-body-small font-light leading-body text-muted-foreground">
          Card details are entered on Stripe&apos;s secure hosted page. Evolution Stables does not receive or store them.
        </p>
      </div>
    </section>
  )
}

function OutcomeStep({ result }: { result: 'confirming' | 'complete' | 'exception' }) {
  if (result === 'confirming') {
    return (
      <section className="rounded-lg border border-border bg-surface p-8 md:p-10" aria-live="polite">
        <span className="label-badge inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-3 py-1 uppercase text-heading"><span aria-hidden="true" className="block size-1.5 rounded-pill bg-edge" />Confirming</span>
        <h2 className="mt-6 text-section-heading font-light leading-display tracking-display text-heading">Confirming your purchase</h2>
        <p className="mt-5 max-w-xl text-body-small font-light leading-body text-ink">
          Stripe has returned you to Evolution Stables. The sale appears here only after the signed payment event has written the holding record.
        </p>
        <div className="mt-7 flex items-center gap-3 text-body-small font-light text-muted-foreground">
          <ClockIcon />
          Checking for the payment record
        </div>
      </section>
    )
  }

  if (result === 'complete') {
    return (
      <section className="rounded-lg border border-border bg-surface p-8 md:p-10" aria-live="polite">
        <StatusBadge status="completed" />
        <h2 className="mt-6 text-section-heading font-light leading-display tracking-display text-heading">Your stake is recorded</h2>
        <p className="mt-5 max-w-xl text-body-small font-light leading-body text-ink">
          Your holding and executed Investor Pack are ready in MyStable. The same record is available to the operator ledger.
        </p>
        <dl className="mt-8 divide-y divide-border border-y border-border">
          <div className="flex justify-between gap-6 py-4">
            <dt className="label-spec text-muted-foreground">Contract reference</dt>
            <dd className="font-mono text-body font-medium text-heading">ES-DSL-2026-900018</dd>
          </div>
          <div className="flex justify-between gap-6 py-4">
            <dt className="label-spec text-muted-foreground">Investor Pack</dt>
            <dd className="text-body font-medium text-heading">Ready</dd>
          </div>
          <div className="flex justify-between gap-6 py-4">
            <dt className="label-spec text-muted-foreground">Proof of address</dt>
            <dd className="text-body font-medium text-muted-foreground">Pending review</dd>
          </div>
        </dl>
      </section>
    )
  }

  return (
    <section className="rounded-lg border border-border bg-surface p-8 md:p-10" role="alert">
      <span className="inline-flex size-11 items-center justify-center rounded-pill border border-destructive/40 text-destructive">
        <AlertIcon />
      </span>
      <h2 className="mt-6 text-section-heading font-light leading-display tracking-display text-heading">Your payment needs review</h2>
      <p className="mt-5 max-w-xl text-body-small font-light leading-body text-ink">
        We received a payment signal but could not finalise the holding record. Do not pay again. Evolution Stables has enough information to investigate.
      </p>
      <p className="mt-5 font-mono text-micro text-muted-foreground">Reference PAYMENT-REVIEW-PREVIEW</p>
    </section>
  )
}

/** Dev-only viewport toggle for testing desktop modal shell vs mobile full-screen. */
function DevViewportToggle({ children }: { children: (viewport: 'desktop' | 'mobile') => React.ReactNode }) {
  const isDev = process.env.NODE_ENV === 'development'
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>(() => {
    if (!isDev || typeof window === 'undefined') return 'desktop'
    return (localStorage.getItem('dev:viewport') as 'desktop' | 'mobile') ?? 'desktop'
  })

  useEffect(() => {
    if (!isDev) return
    localStorage.setItem('dev:viewport', viewport)
  }, [isDev, viewport])

  if (!isDev) return <>{children('mobile')}</>

  return (
    <>
      <button
        onClick={() => setViewport(v => v === 'desktop' ? 'mobile' : 'desktop')}
        className="fixed bottom-4 right-4 z-[9999] rounded-lg bg-black/80 px-3 py-2 text-xs text-white backdrop-blur border border-white/10 shadow-lg"
        aria-label="Toggle dev viewport"
      >
        Dev: {viewport} viewport
      </button>
      {children(viewport)}
    </>
  )
}

export function PurchaseJourney({
  preview,
  heroUrl,
  initialView = 'terms',
  initialSelectedIndex,
  initialStakeValue,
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


  const [view, setView] = useState<PurchasePreviewState>(initialView)
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const requested = initialSelectedIndex
    return typeof requested === 'number' && Number.isInteger(requested)
      && requested >= 0 && requested < preview.quotes.length
      ? requested
      : 1
  })
  const [account, setAccount] = useState(accountSummary)
  const isLiveFlow = !previewMode
  const nameBlockReason = account
    ? purchaseNameBlockReason({
        fullName: account.fullName,
        legalNameConfirmedAt: account.legalNameConfirmedAt,
        kycVerifiedName: account.kycVerifiedName,
      })
    : 'sign in to confirm your legal name'
  const nameReady = previewMode || (signedIn && account !== null && nameBlockReason === null)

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
    if (seq !== quoteRequestSeq.current) throw new StaleQuoteRequest()
    return data.quote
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

  async function startIdentity() {
    if (!documents || !signedIn || account === null || !nameReady || identityBusy) return
    if (typedSignature.trim() === '' || !signaturesMatch(typedSignature, account.fullName)) return
    setIdentityBusy(true)
    try {
      const response = await fetch('/api/purchase/identity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: preview.horse.slug,
          returnPath: `/marketplace/${preview.horse.slug}/invest?view=verify&stake=${String(quote.stake)}`,
          acceptance: {
            pdsAccepted: pdsAccepted,
            saAccepted: saAccepted,
            declarationsAccepted: declarationsAccepted,
            typedSignature: typedSignature,
          },
        }),
        cache: 'no-store',
      })
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        reason?: string
        outcome?: { status: 'verified' } | { status: 'verification_required'; verificationUrl: string }
      } | null
      if (!response.ok || !data || data.ok !== true || data.outcome === undefined) {
        setDocumentsMessage(
          typeof data?.reason === 'string' && data.reason.trim() !== '' ? data.reason : 'identity verification could not start',
        )
        return
      }
      if (data.outcome.status === 'verification_required') {
        setKycOverride(KYC_PENDING)
        window.location.assign(data.outcome.verificationUrl)
        return
      }
      setKycOverride('verified')
      setView('pay')
    } catch {
      setDocumentsMessage('identity verification could not start right now')
    } finally {
      setIdentityBusy(false)
    }
  }

  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState<string | null>(null)

  async function startCheckout() {
    if (checkoutBusy || !documents || !signedIn || account === null || !nameReady || !signatureReady) return
    setCheckoutBusy(true)
    setCheckoutMessage(null)
    try {
      const response = await fetch('/api/purchase/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: preview.horse.slug,
          dslId: preview.dslId,
          stake: quote.stake,
          acceptance: {
            pdsAccepted: pdsAccepted,
            saAccepted: saAccepted,
            declarationsAccepted: declarationsAccepted,
            typedSignature: typedSignature,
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
        setCheckoutMessage(
          typeof data?.reason === 'string' && data.reason.trim() !== ''
            ? data.reason
            : 'checkout could not open right now',
        )
        return
      }
      window.location.assign(data.checkout.checkoutUrl)
    } catch {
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

  // — Slice A: the server owns the Verify and Sign gate. The action redirects
  // to sign-in or legal-name confirmation, or back to this stage with the same
  // stake once the guard opens.
  function verifyReturnPath(): string {
    const stake = quoteState.quote?.stake ?? preview.quotes[selectedIndex].stake
    return `/marketplace/${preview.horse.slug}/invest?view=verify&stake=${encodeURIComponent(String(stake))}`
  }

  function handleReviewAndSign() {
    const next = verifyReturnPath()
    if (!signedIn) {
      window.dispatchEvent(new CustomEvent('open-entry-gate', { detail: { returnPath: next } }))
      return
    }
    window.history.replaceState(null, '', next)
    setView('verify')
  }
  const [pdsRead, setPdsRead] = useState(false)
  const [pdsAccepted, setPdsAccepted] = useState(false)
  const [saRead, setSaRead] = useState(false)
  const [saAccepted, setSaAccepted] = useState(false)
  const [declarationsAccepted, setDeclarationsAccepted] = useState<string[]>([])
  const [typedSignature, setTypedSignature] = useState('')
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
        stake,
        pdsHash: compiled.pack.pds.hash,
        saHash: compiled.pack.sa.hash,
      })
      if (snapshot && signaturesMatch(snapshot.signature, account.fullName)) {
        setPdsRead(snapshot.pdsRead)
        setPdsAccepted(snapshot.pdsAccepted)
        setSaRead(snapshot.saRead)
        setSaAccepted(snapshot.saAccepted)
        setDeclarationsAccepted(snapshot.declarations)
        setTypedSignature(snapshot.signature)
      } else {
        setPdsRead(false)
        setPdsAccepted(false)
        setSaRead(false)
        setSaAccepted(false)
        setDeclarationsAccepted([])
        setTypedSignature('')
        saveAcceptanceSnapshot(null, preview.dslId)
      }
    } catch {
      if (seq !== documentsRequestSeq.current) return
      setDocumentsState('error')
      setDocumentsMessage('the investor pack could not be loaded right now')
    }
  }, [account, nameReady, preview.dslId, previewMode, signedIn])

  useEffect(() => {
    if (view !== 'verify' || previewMode || !signedIn) return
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
    if (!documents || documentsState !== 'ready') return
    saveAcceptanceSnapshot(
      {
        dslId: preview.dslId,
        stake: documents.stake,
        pdsHash: documents.pack.pds.hash,
        saHash: documents.pack.sa.hash,
        pdsRead,
        saRead,
        pdsAccepted,
        saAccepted,
        declarations: declarationsAccepted,
        signature: typedSignature,
      },
      preview.dslId,
    )
  }, [documents, documentsState, declarationsAccepted, pdsAccepted, pdsRead, preview.dslId, saAccepted, saRead, typedSignature])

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
    setTypedSignature('')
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
      setTypedSignature('')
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
  const resolvedOffer:
    | (Omit<PurchasePreview['offer'], 'retailPerPercentMonth'> & {
        retailPerPercentMonth?: number
      })
    | null = previewMode
    ? preview.offer
    : serverQuote
      ? {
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
  const kycState: 'verified' | 'required' | 'verification-pending' | 'failed' = previewMode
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
  const result = purchaseResult(view)
  function documentSigned(): boolean {
    return (
      pdsAccepted &&
      saAccepted &&
      declarationsAccepted.length === BUY_FLOW_SA_DECLARATIONS.length &&
      signatureReady
    )
  }

  const confirmedFullName = account?.fullName ?? null
  const signatureReady = signaturesMatch(typedSignature, confirmedFullName)
  const legalComplete =
    nameReady &&
    pdsRead &&
    pdsAccepted &&
    saRead &&
    saAccepted &&
    declarationsAccepted.length === BUY_FLOW_SA_DECLARATIONS.length &&
    signatureReady

  const action = (() => {
    if (stage === 'terms') {
      return { label: 'Review and sign', onClick: handleReviewAndSign, href: null, disabled: false }
    }
    if (stage === 'verify') {
      if (!nameReady) {
        return { label: 'Confirm your legal name', onClick: null, href: null, disabled: true }
      }
      if (!legalComplete) {
        return { label: 'Complete legal review', onClick: null, href: null, disabled: true }
      }
      if (kycState === 'required') {
        return { label: 'Start identity verification', onClick: startIdentity, href: null, disabled: identityBusy }
      }
      if (kycState === 'verification-pending') {
        return { label: 'Check verification', onClick: recheckIdentity, href: null, disabled: identityBusy }
      }
      if (kycState === 'failed') {
        return { label: 'Check status', onClick: recheckIdentity, href: null, disabled: identityBusy }
      }
      return { label: 'Continue to payment', onClick: () => setView('pay'), href: null, disabled: false }
    }
    if (stage === 'pay') {
      if (previewMode || !signedIn || account === null) {
        return {
          label: `Pay ${formatMoney(quote.initialNzd)}`,
          onClick: () => setView('confirming'),
          href: null,
          disabled: false,
        }
      }
      return {
        label: checkoutBusy ? 'Opening checkout…' : `Pay ${formatMoney(quote.initialNzd)}`,
        onClick: startCheckout,
        href: null,
        disabled: checkoutBusy || !signatureReady || !documentSigned(),
      }
    }
    if (result === 'complete') {
      return { label: 'Open MyStable', onClick: null, href: '/mystable?session_id=preview', disabled: false }
    }
    if (result === 'confirming') {
      return { label: 'Check purchase status', onClick: () => setView('complete'), href: null, disabled: false }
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
    presentation === 'modal'
      ? 'text-section-heading font-light leading-display tracking-display text-heading'
      : 'text-section-heading font-light leading-display tracking-display text-heading md:text-display'

  return (
    <DevViewportToggle>
      {viewport => (
        <Shell className={presentation === 'modal' ? 'bg-transparent pb-24 text-ink' : 'bg-canvas pb-32 text-ink lg:pb-0'}>
          {viewport === 'desktop' ? (
            <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
              <div className="w-full max-w-[512px] h-[900px] max-h-[calc(100dvh-2rem)] rounded-3xl border border-border bg-surface overflow-hidden flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.05)]">
    <Shell className={presentation === 'modal' ? 'bg-transparent pb-24 text-ink' : 'bg-canvas pb-32 text-ink lg:pb-0'}>

      <section className={presentation === 'modal' ? 'mx-auto w-full max-w-5xl px-6 pb-20 pt-6 md:px-8 md:pt-8' : 'mx-auto w-full max-w-6xl px-12 pb-24 pt-28 md:px-16 md:pt-32 lg:px-20'}>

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

          <div className="flex items-center gap-4">

            {signedIn ? (

              <form action={signOutAction}>

                <input

                  type="hidden"

                  name="next"

                  value={`/marketplace/${preview.horse.slug}/invest?view=${view}&stake=${quote.stake}`}

                />

                <button

                  type="submit"

                  className="label-action min-h-11 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"

                >

                  Sign out

                </button>

              </form>

            ) : null}

            <p className="label-spec text-muted-foreground">Investor checkout</p>

          </div>

        </div>



        <div className="mt-8 max-w-4xl">

          <h1 className={headingClass}>

            Your <span className="type-accent text-gold">stake</span> in {preview.horse.legalName}

          </h1>

          <p className="mt-6 max-w-2xl text-body-small font-light leading-body text-ink">

            Review the terms, sign the legal pack and complete identity before the payment step. You can refresh or return without losing recorded acceptance.

          </p>

        </div>



        {previewMode ? (

          <div className="mt-8 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-raised p-4">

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

              <option value="verify">2 · Verify and sign</option>

              <option value="kyc-pending">2 · KYC pending</option>

              <option value="kyc-failed">2 · KYC failed</option>

              <option value="pay">3 · Payment</option>

              <option value="payment-declined">3 · Payment declined</option>

              <option value="payment-cancelled">3 · Payment cancelled</option>

              <option value="pending">Return · Confirming</option>

              <option value="complete">Return · Complete</option>

              <option value="exception">Return · Exception</option>

            </select>

          </div>

        ) : null}



        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12">

          <div className="order-1 min-w-0 space-y-8">

            <StageProgress stage={stage} />

            {stage === 'terms' ? (

              <TermsStep

                ladder={ladder}

                offer={resolvedOffer ?? preview.offer}

                refundSentence={resolvedRefundSentence}

                selectedStake={quote.stake}

                quote={quote}

                stakeUpdating={quoteState.updating}

                onSelectStake={selectStake}

              />

            ) : null}

            {stage === 'verify' ? (

              <div className="space-y-8">

                {account ? (

                  <NameConfirmation

                    account={account}

                    returnPath={verifyReturnPath()}

                    disabled={previewMode}

                  />

                ) : null}

                {nameReady ? (

                  <VerifyStep

                    kycState={kycState}

                    identityBusy={identityBusy}

                    legalComplete={legalComplete}

                    startIdentity={startIdentity}

                    recheckIdentity={recheckIdentity}

                    documents={documents}

                    documentsState={documentsState}

                    documentsMessage={documentsMessage}

                    pdsRead={pdsRead}

                    pdsAccepted={pdsAccepted}

                    saRead={saRead}

                    saAccepted={saAccepted}

                    declarationsAccepted={declarationsAccepted}

                    typedSignature={typedSignature}

                    signatureReady={signatureReady}

                    retryDocuments={() => documentsLoadRef.current = ''}

                    setPdsRead={setPdsRead}

                    setPdsAccepted={setPdsAccepted}

                    setSaRead={setSaRead}

                    setSaAccepted={setSaAccepted}

                    toggleDeclaration={toggleDeclaration}

                    setTypedSignature={setTypedSignature}

                  />

                ) : (

                  <section className="rounded-lg border border-border bg-surface p-6 md:p-8">

                    <h2 className="text-card-heading font-medium text-heading">Confirm your name to continue</h2>

                    <p className="mt-3 text-body-small font-light leading-body text-ink">

                      The Investor Pack stays locked until your first and last name are confirmed and any identity mismatch is resolved.

                    </p>

                  </section>

                )}

              </div>

            ) : null}

            {stage === 'pay' ? <PayStep offer={resolvedOffer ?? preview.offer} quote={quote} refundSentence={resolvedRefundSentence} paymentState={paymentState} checkoutMessage={checkoutBusy || !previewMode ? checkoutMessage : null} /> : null}

            {stage === 'return' && result ? <OutcomeStep result={result} /> : null}

          </div>



          <aside className="hidden self-start rounded-lg border border-border bg-surface p-6 shadow-panel lg:sticky lg:top-28 lg:order-2 lg:block">

            <PurchaseSummary

              preview={preview}

              quote={quote}

              offer={resolvedOffer ?? preview.offer}

              heroUrl={heroUrl}

              stage={stage}

            />

            {action.href ? (

              <Link href={action.href} className={`${ACTION_CLASS} mt-7`}>

                {action.label}

                <ArrowIcon />

              </Link>

            ) : (

              <button

                type="button"

                onClick={action.onClick ?? undefined}

                disabled={action.disabled}

                className={`${ACTION_CLASS} mt-7`}

              >

                {action.label}

                <ArrowIcon />

              </button>

            )}

            <p className="mt-4 text-center text-micro font-light leading-body text-muted-foreground">

              Legal pack {preview.legal.packVersion} · Your acceptance is recorded before payment.

            </p>

          </aside>

        </div>

      </section>



      <div className="fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-canvas/95 px-4 pt-3 backdrop-blur-md lg:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>

        <div className="mx-auto flex max-w-6xl items-center gap-4">

          <div className="min-w-0 flex-1">

            <p className="font-mono text-body font-medium text-heading">{formatMoney(quote.initialNzd)}</p>

            <p className="label-spec truncate text-muted-foreground">{formatStake(quote.stake)} for {formatMoney(quote.monthlyNzd)} / month</p>

          </div>

          {action.href ? (

            <Link href={action.href} className="label-action inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-pill bg-heading px-5 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge">

              {action.label}

            </Link>

          ) : (

            <button

              type="button"

              onClick={action.onClick ?? undefined}

              disabled={action.disabled}

              className="label-action inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-pill bg-heading px-5 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"

            >

              {action.label}

            </button>

          )}

        </div>

      </div>

    </Shell>

  )

              </div>
            </div>
          ) : (
            <>
    <Shell className={presentation === 'modal' ? 'bg-transparent pb-24 text-ink' : 'bg-canvas pb-32 text-ink lg:pb-0'}>

      <section className={presentation === 'modal' ? 'mx-auto w-full max-w-5xl px-6 pb-20 pt-6 md:px-8 md:pt-8' : 'mx-auto w-full max-w-6xl px-12 pb-24 pt-28 md:px-16 md:pt-32 lg:px-20'}>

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

          <div className="flex items-center gap-4">

            {signedIn ? (

              <form action={signOutAction}>

                <input

                  type="hidden"

                  name="next"

                  value={`/marketplace/${preview.horse.slug}/invest?view=${view}&stake=${quote.stake}`}

                />

                <button

                  type="submit"

                  className="label-action min-h-11 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"

                >

                  Sign out

                </button>

              </form>

            ) : null}

            <p className="label-spec text-muted-foreground">Investor checkout</p>

          </div>

        </div>



        <div className="mt-8 max-w-4xl">

          <h1 className={headingClass}>

            Your <span className="type-accent text-gold">stake</span> in {preview.horse.legalName}

          </h1>

          <p className="mt-6 max-w-2xl text-body-small font-light leading-body text-ink">

            Review the terms, sign the legal pack and complete identity before the payment step. You can refresh or return without losing recorded acceptance.

          </p>

        </div>



        {previewMode ? (

          <div className="mt-8 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-raised p-4">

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

              <option value="verify">2 · Verify and sign</option>

              <option value="kyc-pending">2 · KYC pending</option>

              <option value="kyc-failed">2 · KYC failed</option>

              <option value="pay">3 · Payment</option>

              <option value="payment-declined">3 · Payment declined</option>

              <option value="payment-cancelled">3 · Payment cancelled</option>

              <option value="pending">Return · Confirming</option>

              <option value="complete">Return · Complete</option>

              <option value="exception">Return · Exception</option>

            </select>

          </div>

        ) : null}



        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12">

          <div className="order-1 min-w-0 space-y-8">

            <StageProgress stage={stage} />

            {stage === 'terms' ? (

              <TermsStep

                ladder={ladder}

                offer={resolvedOffer ?? preview.offer}

                refundSentence={resolvedRefundSentence}

                selectedStake={quote.stake}

                quote={quote}

                stakeUpdating={quoteState.updating}

                onSelectStake={selectStake}

              />

            ) : null}

            {stage === 'verify' ? (

              <div className="space-y-8">

                {account ? (

                  <NameConfirmation

                    account={account}

                    returnPath={verifyReturnPath()}

                    disabled={previewMode}

                  />

                ) : null}

                {nameReady ? (

                  <VerifyStep

                    kycState={kycState}

                    identityBusy={identityBusy}

                    legalComplete={legalComplete}

                    startIdentity={startIdentity}

                    recheckIdentity={recheckIdentity}

                    documents={documents}

                    documentsState={documentsState}

                    documentsMessage={documentsMessage}

                    pdsRead={pdsRead}

                    pdsAccepted={pdsAccepted}

                    saRead={saRead}

                    saAccepted={saAccepted}

                    declarationsAccepted={declarationsAccepted}

                    typedSignature={typedSignature}

                    signatureReady={signatureReady}

                    retryDocuments={() => documentsLoadRef.current = ''}

                    setPdsRead={setPdsRead}

                    setPdsAccepted={setPdsAccepted}

                    setSaRead={setSaRead}

                    setSaAccepted={setSaAccepted}

                    toggleDeclaration={toggleDeclaration}

                    setTypedSignature={setTypedSignature}

                  />

                ) : (

                  <section className="rounded-lg border border-border bg-surface p-6 md:p-8">

                    <h2 className="text-card-heading font-medium text-heading">Confirm your name to continue</h2>

                    <p className="mt-3 text-body-small font-light leading-body text-ink">

                      The Investor Pack stays locked until your first and last name are confirmed and any identity mismatch is resolved.

                    </p>

                  </section>

                )}

              </div>

            ) : null}

            {stage === 'pay' ? <PayStep offer={resolvedOffer ?? preview.offer} quote={quote} refundSentence={resolvedRefundSentence} paymentState={paymentState} checkoutMessage={checkoutBusy || !previewMode ? checkoutMessage : null} /> : null}

            {stage === 'return' && result ? <OutcomeStep result={result} /> : null}

          </div>



          <aside className="hidden self-start rounded-lg border border-border bg-surface p-6 shadow-panel lg:sticky lg:top-28 lg:order-2 lg:block">

            <PurchaseSummary

              preview={preview}

              quote={quote}

              offer={resolvedOffer ?? preview.offer}

              heroUrl={heroUrl}

              stage={stage}

            />

            {action.href ? (

              <Link href={action.href} className={`${ACTION_CLASS} mt-7`}>

                {action.label}

                <ArrowIcon />

              </Link>

            ) : (

              <button

                type="button"

                onClick={action.onClick ?? undefined}

                disabled={action.disabled}

                className={`${ACTION_CLASS} mt-7`}

              >

                {action.label}

                <ArrowIcon />

              </button>

            )}

            <p className="mt-4 text-center text-micro font-light leading-body text-muted-foreground">

              Legal pack {preview.legal.packVersion} · Your acceptance is recorded before payment.

            </p>

          </aside>

        </div>

      </section>



      <div className="fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-canvas/95 px-4 pt-3 backdrop-blur-md lg:hidden" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>

        <div className="mx-auto flex max-w-6xl items-center gap-4">

          <div className="min-w-0 flex-1">

            <p className="font-mono text-body font-medium text-heading">{formatMoney(quote.initialNzd)}</p>

            <p className="label-spec truncate text-muted-foreground">{formatStake(quote.stake)} for {formatMoney(quote.monthlyNzd)} / month</p>

          </div>

          {action.href ? (

            <Link href={action.href} className="label-action inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-pill bg-heading px-5 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge">

              {action.label}

            </Link>

          ) : (

            <button

              type="button"

              onClick={action.onClick ?? undefined}

              disabled={action.disabled}

              className="label-action inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-pill bg-heading px-5 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"

            >

              {action.label}

            </button>

          )}

        </div>

      </div>

    </Shell>

  )

            </>
          )}
        </Shell>
      )}
    </DevViewportToggle>
  )
}
