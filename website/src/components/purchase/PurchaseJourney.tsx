'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState, useTransition } from 'react'

import { BUY_FLOW_SA_DECLARATIONS, type EnginePurchaseQuote } from '../../lib/engineClient'
import {
  PURCHASE_STAGES,
  type PurchasePreview,
  type PurchasePreviewState,
  type PurchaseStage,
  type StakeQuote,
} from '../../lib/purchasePreview'
import StatusBadge from '../StatusBadge'
import { enterVerifyAction, signOutAction } from '../../app/login/actions'

type ServerQuote = EnginePurchaseQuote & { refundSentence: string }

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

type PurchaseJourneyProps = {
  preview: PurchasePreview
  heroUrl: string | null
  initialView?: PurchasePreviewState
  initialSelectedIndex?: number
  initialStakeValue?: number
  signedIn?: boolean
  previewMode?: boolean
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

function LegalDocumentSummary({
  title,
  version,
  sections,
}: {
  title: string
  version: string
  sections: string[]
}) {
  return (
    <details className="group border-t border-border py-4 first:border-t-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge">
        <span>
          <span className="block text-body font-medium text-heading">{title}</span>
          <span className="mt-1 block label-spec text-muted-foreground">Version {version}</span>
        </span>
        <span className="label-action text-gold group-open:hidden">Review</span>
        <span className="label-action hidden text-muted-foreground group-open:inline">Close</span>
      </summary>
      <div className="legal-doc mt-4 rounded-sm border border-legal-border bg-legal-surface p-5 text-legal-ink">
        <p className="text-body font-medium">Contents</p>
        <ol className="mt-3 grid gap-x-8 gap-y-2 text-body-small sm:grid-cols-2">
          {sections.map((section, index) => (
            <li key={section} className="flex gap-2">
              <span className="font-mono text-micro">{String(index + 1).padStart(2, '0')}</span>
              <span>{section}</span>
            </li>
          ))}
        </ol>
        <p className="mt-5 border-t border-legal-border pt-4 text-micro leading-body">
          The complete executed document is loaded from the engine before signing.
        </p>
      </div>
    </details>
  )
}

function VerifyStep({
  preview,
  legalComplete,
  pdsAccepted,
  saAccepted,
  declarationsAccepted,
  typedSignature,
  kycState,
  setPdsAccepted,
  setSaAccepted,
  setDeclarationsAccepted,
  setTypedSignature,
  startIdentity,
  checkIdentity,
}: {
  preview: PurchasePreview
  legalComplete: boolean
  pdsAccepted: boolean
  saAccepted: boolean
  declarationsAccepted: readonly string[]
  typedSignature: string
  kycState: 'verified' | 'required' | 'verification-pending' | 'failed'
  setPdsAccepted: (value: boolean) => void
  setSaAccepted: (value: boolean) => void
  setDeclarationsAccepted: (value: string[]) => void
  setTypedSignature: (value: string) => void
  startIdentity: () => void
  checkIdentity: () => void
}) {
  const signatureId = useId()

  function toggleDeclaration(declaration: string) {
    setDeclarationsAccepted(
      declarationsAccepted.includes(declaration)
        ? declarationsAccepted.filter((item) => item !== declaration)
        : [...declarationsAccepted, declaration],
    )
  }

  return (
    <section className="rounded-lg border border-border bg-surface p-6 md:p-8" aria-labelledby="verify-sign-heading">
      <h2 id="verify-sign-heading" className="text-section-heading font-light leading-display tracking-display text-heading">
        Review the pack and verify your identity
      </h2>
      <p className="mt-5 max-w-2xl text-body-small font-light leading-body text-ink">
        The legal pack is tied to your selected stake and the published offer. Identity is required before payment.
      </p>

      <div className="mt-9">
        <LegalDocumentSummary
          title="Product Disclosure Statement"
          version={preview.legal.pdsVersion}
          sections={[
            'Key information summary',
            'Title and structure',
            'Asset specifics',
            'Commercial model',
            'Deposit, float and billing',
            'Investor return and allocation',
            'Exit, default and forfeiture',
            'Risk disclosure',
            'Investment details',
            'Investor declaration',
          ]}
        />
        <LegalDocumentSummary
          title="Syndicate Agreement"
          version={preview.legal.saVersion}
          sections={[
            'Formation and parties',
            'Syndicate shares',
            'Lease duration',
            'Equine welfare',
            'Manager powers and duties',
            'Fees and billing',
            'Investor returns',
            'Insurance and termination',
            'Dispute resolution',
            'Statutory declarations and execution',
          ]}
        />
      </div>

      <fieldset className="mt-8 space-y-4 border-t border-border pt-7">
        <legend className="text-card-heading font-light text-heading">Acceptance</legend>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={pdsAccepted}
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
            onChange={(event) => setSaAccepted(event.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          />
          <span className="text-body-small font-light leading-body text-ink">
            I have read and accept the Syndicate Agreement.
          </span>
        </label>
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
                onChange={() => toggleDeclaration(declaration)}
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
          Your acceptance is recorded with the document hashes and timestamp at the signing action.
        </p>
      </div>

      <div className="mt-8 border-t border-border pt-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-xl">
            <h3 className="text-card-heading font-medium text-heading">Identity verification</h3>
            {kycState === 'required' ? (
              <p className="mt-2 text-body-small font-light leading-body text-ink">
                Stripe Identity confirms your identity once. Your legal acceptance remains attached if you leave and return.
              </p>
            ) : null}
            {kycState === 'verification-pending' ? (
              <p className="mt-2 text-body-small font-light leading-body text-ink">
                Verification is in progress. You can safely leave this page and return when Stripe has completed the check.
              </p>
            ) : null}
            {kycState === 'failed' ? (
              <p className="mt-2 text-body-small font-light leading-body text-ink">
                We could not verify your identity. Check that your document is current and clearly readable, then try again.
              </p>
            ) : null}
            {kycState === 'verified' ? (
              <p className="mt-2 text-body-small font-light leading-body text-ink">
                Your identity is verified. You can continue to the payment summary.
              </p>
            ) : null}
          </div>
          <span
            className={[
              'inline-flex min-h-11 items-center gap-2 rounded-pill border px-4 text-label font-medium',
              kycState === 'verified'
                ? 'border-edge text-heading'
                : kycState === 'failed'
                  ? 'border-destructive/40 text-destructive'
                  : 'border-border text-muted-foreground',
            ].join(' ')}
          >
            {kycState === 'verified' ? <CheckIcon /> : kycState === 'verification-pending' ? <ClockIcon /> : <AlertIcon />}
            {kycState === 'verified'
              ? 'Verified'
              : kycState === 'verification-pending'
                ? 'Pending'
                : kycState === 'failed'
                  ? 'Action needed'
                  : 'Required'}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {kycState === 'required' ? (
            <button type="button" onClick={startIdentity} disabled={!legalComplete} className={SECONDARY_CLASS}>
              Start identity verification
              <ArrowIcon />
            </button>
          ) : null}
          {kycState === 'verification-pending' ? (
            <button type="button" onClick={checkIdentity} className={SECONDARY_CLASS}>
              Check verification
            </button>
          ) : null}
          {kycState === 'failed' ? (
            <button type="button" onClick={startIdentity} className={SECONDARY_CLASS}>
              Try identity again
            </button>
          ) : null}
          {kycState === 'verified' ? (
            <span className="inline-flex min-h-11 items-center gap-2 text-body-small font-medium text-heading">
              <CheckIcon /> Identity complete
            </span>
          ) : null}
        </div>
        {!legalComplete && kycState === 'required' ? (
          <p className="mt-3 text-micro font-light leading-body text-muted-foreground">
            Complete the legal acceptance and signature first.
          </p>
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
}: {
  offer: PurchasePreview['offer']
  quote: StakeQuote
  refundSentence: string
  paymentState: 'ready' | 'declined' | 'cancelled'
}) {
  return (
    <section className="rounded-lg border border-border bg-surface p-6 md:p-8" aria-labelledby="payment-heading">
      <h2 id="payment-heading" className="text-section-heading font-light leading-display tracking-display text-heading">
        Pay the initial amount
      </h2>
      <p className="mt-5 max-w-2xl text-body-small font-light leading-body text-ink">
        Payment opens in Stripe&apos;s hosted checkout. Your selected stake is reserved while the session is open.
      </p>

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

export function PurchaseJourney({
  preview,
  heroUrl,
  initialView = 'terms',
  initialSelectedIndex,
  initialStakeValue,
  signedIn = false,
  previewMode = false,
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
  const [isEnteringVerify, startEnterVerify] = useTransition()
  const isLiveFlow = !previewMode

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
  function handleReviewAndSign() {
    const stake = quoteState.quote?.stake ?? preview.quotes[selectedIndex].stake
    startEnterVerify(async () => {
      await enterVerifyAction({ slug: preview.horse.slug, stake })
    })
  }
  const [pdsAccepted, setPdsAccepted] = useState(false)
  const [saAccepted, setSaAccepted] = useState(false)
  const [declarationsAccepted, setDeclarationsAccepted] = useState<string[]>([])
  const [typedSignature, setTypedSignature] = useState('')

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
  const kycState = currentKyc(view)
  const paymentState = currentPayment(view)
  const result = purchaseResult(view)
  const legalComplete =
    pdsAccepted &&
    saAccepted &&
    declarationsAccepted.length === BUY_FLOW_SA_DECLARATIONS.length &&
    typedSignature.trim().length > 0

  const action = (() => {
    if (stage === 'terms') {
      return { label: 'Review and sign', onClick: handleReviewAndSign, href: null, disabled: isEnteringVerify }
    }
    if (stage === 'verify') {
      if (!legalComplete) {
        return { label: 'Complete legal review', onClick: null, href: null, disabled: true }
      }
      if (kycState === 'required') {
        return { label: 'Start identity verification', onClick: () => setView('kyc-pending'), href: null, disabled: false }
      }
      if (kycState === 'verification-pending') {
        return { label: 'Check verification', onClick: () => setView('pay'), href: null, disabled: false }
      }
      if (kycState === 'failed') {
        return { label: 'Try identity again', onClick: () => setView('kyc-pending'), href: null, disabled: false }
      }
      return { label: 'Continue to payment', onClick: () => setView('pay'), href: null, disabled: false }
    }
    if (stage === 'pay') {
      return {
        label: `Pay ${formatMoney(quote.initialNzd)}`,
        onClick: () => setView('confirming'),
        href: null,
        disabled: false,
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
    return (
      <main className="bg-canvas pb-32 text-ink lg:pb-0">
        <section className="mx-auto w-full max-w-6xl px-12 pb-24 pt-28 md:px-16 md:pt-32 lg:px-20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href={`/marketplace/${preview.horse.slug}`}
              className="label-action inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              <span aria-hidden="true">←</span> Back to {preview.horse.legalName}
            </Link>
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
      </main>
    )
  }

  return (
    <main className="bg-canvas pb-32 text-ink lg:pb-0">
      <section className="mx-auto w-full max-w-6xl px-12 pb-24 pt-28 md:px-16 md:pt-32 lg:px-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/marketplace/${preview.horse.slug}`}
            className="label-action inline-flex min-h-11 items-center gap-2 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            <span aria-hidden="true">←</span> Back to {preview.horse.legalName}
          </Link>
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
          <h1 className="text-section-heading font-light leading-display tracking-display text-heading md:text-display">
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
              <VerifyStep
                preview={preview}
                legalComplete={legalComplete}
                pdsAccepted={pdsAccepted}
                saAccepted={saAccepted}
                declarationsAccepted={declarationsAccepted}
                typedSignature={typedSignature}
                kycState={kycState}
                setPdsAccepted={setPdsAccepted}
                setSaAccepted={setSaAccepted}
                setDeclarationsAccepted={setDeclarationsAccepted}
                setTypedSignature={setTypedSignature}
                startIdentity={() => setView('kyc-pending')}
                checkIdentity={() => setView('pay')}
              />
            ) : null}
            {stage === 'pay' ? <PayStep offer={resolvedOffer ?? preview.offer} quote={quote} refundSentence={resolvedRefundSentence} paymentState={paymentState} /> : null}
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
    </main>
  )
}
