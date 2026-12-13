'use client'

import React from 'react'

import { step5Copy } from '../../content/purchase'
import { formatMoney, formatStake } from '../../lib/purchasePreview'
import { Button } from '../ui/Button'
import { FigureRow } from '../ui/FigureRow'
import { AlertIcon } from './purchaseUi'

/**
 * The ownership record is the receipt line: it shows the whole-NZD amount that
 * was charged, matching the PDS/SA, MyStable, and the operator ledger.
 */
function formatAmount(value: number): string {
  return formatMoney(value)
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
  statusRefreshFailed: boolean
  horseName: string
  trainer: string | null
}

export function Step5CompletionActions() {
  return (
    <div className="grid h-12 min-h-12 grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-2 sm:gap-3">
      <Button href="/mystable" fullWidth className="h-12 min-h-12">
        {step5Copy.myStableAction}
      </Button>
      <Button variant="ghost" href="/marketplace" fullWidth className="h-12 min-h-12">
        {step5Copy.marketplaceAction}
      </Button>
    </div>
  )
}

function CompletionTick() {
  return (
    <div className="relative grid place-items-center" aria-hidden="true">
      <span className="pointer-events-none absolute size-28 rounded-pill bg-status-active/15 blur-xl" />
      <span className="relative grid size-16 shrink-0 place-items-center rounded-pill border-4 border-status-active text-status-active shadow-glow-success transition-[opacity,scale] duration-collapse ease-enter starting:scale-90 starting:opacity-0">
        <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="m4 12.5 5 5L20 6.5" />
        </svg>
      </span>
    </div>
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
  statusRefreshFailed,
  horseName,
  trainer,
}: Step5ConfirmProps) {
  if (state === 'complete' && sale !== null) {
    return (
      <section
        className="mx-auto flex min-h-full w-full max-w-[416px] flex-col items-center justify-center gap-5 text-center"
        aria-labelledby="confirm-heading"
      >
        <CompletionTick />
        <div>
          <p className="label-eyebrow text-muted-foreground">{step5Copy.completeBadge}</p>
          <h2 id="confirm-heading" className="mt-2 text-card-heading font-light leading-heading text-heading">
            {step5Copy.completeHeading(horseName)}
          </h2>
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            {step5Copy.completeBody(trainer)}
          </p>
        </div>

        <div className="w-full rounded-lg border border-border bg-raised p-4 text-left">
          <p className="label-eyebrow text-gold">{step5Copy.holdingHeading}</p>
          <dl className="mt-3 divide-y divide-border border-y border-border">
            <FigureRow
              variant="default"
              label={step5Copy.contractReference}
              value={<span className="font-mono text-body font-medium break-all text-heading">{sale.contractId}</span>}
            />
            <FigureRow
              variant="heading"
              label={step5Copy.yourStake}
              value={<span className="text-body font-medium tabular-nums text-heading">{formatStake(sale.stake)}</span>}
            />
            <FigureRow
              variant="heading"
              label={step5Copy.initialPayment}
              value={
                <span className="tabular-nums text-section-heading font-light leading-none tracking-tight text-heading">
                  {formatAmount(sale.amount)}
                </span>
              }
            />
          </dl>

          <details className="mt-4 border-t border-border pt-3">
            <summary className="min-h-11 cursor-pointer py-3 label-eyebrow text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge">
              {step5Copy.documentHashes}
            </summary>
            <dl className="mt-1 space-y-3">
              {[
                [step5Copy.pdsHash, sale.pdsHash],
                [step5Copy.saHash, sale.saHash],
                [step5Copy.executedPackHash, sale.executedPackPdfHash],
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
          {step5Copy.pendingBadge}
        </span>
        <div>
          <h2 id="confirm-heading" className="text-card-heading font-light leading-heading text-heading">
            {step5Copy.pendingHeading}
          </h2>
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            {step5Copy.pendingBody}
          </p>
          {sessionId !== null ? (
            <p className="mt-4 font-mono text-micro text-muted-foreground">{step5Copy.session(sessionId)}</p>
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
            {step5Copy.exceptionHeading}
          </h2>
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            {step5Copy.exceptionBody}
          </p>
          {sessionId !== null ? (
            <p className="mt-4 font-mono text-micro text-muted-foreground">{step5Copy.session(sessionId)}</p>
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
        {step5Copy.confirmingBadge}
      </span>
      <div>
        <h2 id="confirm-heading" className="text-card-heading font-light leading-heading text-heading">
          {step5Copy.confirmingHeading}
        </h2>
        <p className="mt-3 text-body-small font-light leading-body text-ink">
          {step5Copy.confirmingBody}
        </p>
        {sessionId !== null ? (
          <p className="mt-4 font-mono text-micro text-muted-foreground">{step5Copy.session(sessionId)}</p>
        ) : null}
        {statusRefreshFailed ? (
          <div
            role="alert"
            className="mt-4 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3 text-left"
          >
            <p className="text-body-small font-medium text-destructive">
              {step5Copy.statusRefreshError}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  )
}
