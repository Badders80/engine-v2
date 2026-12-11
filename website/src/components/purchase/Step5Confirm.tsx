'use client'

import Link from 'next/link'
import React from 'react'

import { formatStake } from '../../lib/purchasePreview'
import { ACTION_CLASS, AlertIcon, SECONDARY_CLASS } from './purchaseUi'

/**
 * The ownership record is the receipt line: it shows the whole-NZD amount that
 * was charged, matching the PDS/SA, MyStable, and the operator ledger.
 */
function formatAmount(value: number): string {
  return new Intl.NumberFormat('en-NZ', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export type OwnershipRecord = {
  id: string
  contractId: string
  stake: number
  amount: number
  pdsHash: string
  saHash: string
  executedPackPdfHash: string
  createdAt: string
  stripeSessionId: string
}

export type Step5ConfirmProps = {
  state: 'confirming' | 'complete' | 'settling' | 'exception'
  sessionId: string | null
  sale: OwnershipRecord | null
  pendingNotice: string | null
  errorMessage: string | null
  horseSlug: string
}

export function Step5CompletionActions() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      <Link href="/mystable" className={`${ACTION_CLASS} w-full`}>
        View MyStable
      </Link>
      <Link href="/marketplace" className={`${SECONDARY_CLASS} w-full`}>
        Return to Marketplace
      </Link>
    </div>
  )
}

function CompletionTick() {
  return (
    <span
      className="grid size-16 shrink-0 place-items-center rounded-pill border-4 border-status-active text-status-active shadow-glow-success"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="m4 12.5 5 5L20 6.5" />
      </svg>
    </span>
  )
}

/**
 * Step 5 — the in-flow confirmation.
 *
 * A pending payment never claims ownership: the holding only appears once the
 * webhook has written the sale row. Complete-state actions are rendered by the
 * route's pinned footer, not duplicated here.
 */
export function Step5Confirm({
  state,
  sessionId,
  sale,
  pendingNotice,
  errorMessage,
}: Step5ConfirmProps) {
  if (state === 'complete' && sale !== null) {
    return (
      <section
        className="mx-auto flex min-h-full w-full max-w-[416px] flex-col items-center justify-center gap-5 text-center"
        aria-labelledby="confirm-heading"
      >
        <CompletionTick />
        <div>
          <p className="label-eyebrow text-muted-foreground">Subscription complete</p>
          <h2 id="confirm-heading" className="mt-2 text-card-heading font-light leading-heading text-heading">
            You’re in.
          </h2>
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            Your stake is recorded. The holding and executed Investor Pack are ready in MyStable.
          </p>
        </div>

        <div className="w-full rounded-lg border border-border bg-raised p-4 text-left">
          <p className="label-eyebrow text-gold">Ownership Record</p>
          <dl className="mt-3 divide-y divide-border border-y border-border">
            <div className="flex items-end justify-between gap-4 py-3">
              <dt className="label-eyebrow text-muted-foreground">Contract reference</dt>
              <dd className="font-mono text-body font-medium break-all text-heading">{sale.contractId}</dd>
            </div>
            <div className="flex items-end justify-between gap-4 py-3">
              <dt className="label-eyebrow text-muted-foreground">Your stake</dt>
              <dd className="text-body font-medium tabular-nums text-heading">{formatStake(sale.stake)}</dd>
            </div>
            <div className="flex items-end justify-between gap-4 py-3">
              <dt className="label-eyebrow text-muted-foreground">Amount paid</dt>
              <dd className="text-right">
                <span className="inline-flex items-baseline gap-1">
                  <span className="tabular-nums text-section-heading font-light leading-none tracking-tight text-heading">
                    {formatAmount(sale.amount)}
                  </span>
                  <span className="text-body-small font-light leading-none text-muted-foreground">NZD</span>
                </span>
              </dd>
            </div>
          </dl>

          <details className="mt-4 border-t border-border pt-3">
            <summary className="min-h-11 cursor-pointer py-3 label-eyebrow text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge">
              Document hashes
            </summary>
            <dl className="mt-1 space-y-3">
              {[
                ['Investor Pack (PDS)', sale.pdsHash],
                ['Investor Pack (SA)', sale.saHash],
                ['Executed pack', sale.executedPackPdfHash],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="label-eyebrow text-muted-foreground">{label}</dt>
                  <dd className="mt-1 font-mono text-micro break-all text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </section>
    )
  }

  if (state === 'settling') {
    return (
      <section
        className="mx-auto flex min-h-full w-full max-w-[416px] flex-col items-center justify-center gap-5 text-center"
        aria-labelledby="confirm-heading"
        aria-live="polite"
      >
        <span className="label-badge inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-3 py-1 uppercase text-heading">
          <span aria-hidden="true" className="block size-1.5 rounded-pill bg-edge" />
          Pending
        </span>
        <div>
          <h2 id="confirm-heading" className="text-card-heading font-light leading-heading text-heading">
            Your payment is settling
          </h2>
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            {pendingNotice ??
              'Payment confirmation is pending from Stripe. This stake is pending settlement and is not recorded until the sale row is written.'}
          </p>
          {sessionId !== null ? (
            <p className="mt-4 font-mono text-micro text-muted-foreground">Session {sessionId}</p>
          ) : null}
        </div>
      </section>
    )
  }

  if (state === 'exception') {
    return (
      <section
        className="mx-auto flex min-h-full w-full max-w-[416px] flex-col items-center justify-center gap-5 text-center"
        aria-labelledby="confirm-heading"
        role="alert"
      >
        <span className="inline-flex size-11 items-center justify-center rounded-pill border border-destructive/40 text-destructive">
          <AlertIcon />
        </span>
        <div>
          <h2 id="confirm-heading" className="text-card-heading font-light leading-heading text-heading">
            Your payment needs review
          </h2>
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            We received a payment signal but could not finalise the holding record. Do not pay again.
            Evolution Stables has enough information to investigate.
          </p>
          {sessionId !== null ? (
            <p className="mt-4 font-mono text-micro text-muted-foreground">Session {sessionId}</p>
          ) : null}
        </div>
      </section>
    )
  }

  return (
    <section
      className="mx-auto flex min-h-full w-full max-w-[416px] flex-col items-center justify-center gap-5 text-center"
      aria-labelledby="confirm-heading"
      aria-live="polite"
    >
      <span className="label-badge inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-3 py-1 uppercase text-heading">
        <span aria-hidden="true" className="block size-1.5 rounded-pill bg-edge" />
        Confirming
      </span>
      <div>
        <h2 id="confirm-heading" className="text-card-heading font-light leading-heading text-heading">
          Confirming your purchase
        </h2>
        <p className="mt-3 text-body-small font-light leading-body text-ink">
          Stripe has returned you to Evolution Stables. The holding appears here only after the signed
          payment event has written the sale record.
        </p>
        {sessionId !== null ? (
          <p className="mt-4 font-mono text-micro text-muted-foreground">Session {sessionId}</p>
        ) : null}
        {errorMessage !== null ? (
          <div
            role="alert"
            className="mt-4 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3 text-left"
          >
            <p className="text-body-small font-medium text-destructive">{errorMessage}</p>
          </div>
        ) : null}
      </div>
    </section>
  )
}
