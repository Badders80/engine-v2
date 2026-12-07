'use client'

import Link from 'next/link'

import { formatStake } from '../../lib/purchasePreview'
import { AlertIcon, LockIcon } from './purchaseUi'

/**
 * The ownership record is the receipt line: it shows the whole-NZD amount that
 * was charged, matching the PDS/SA, MyStable, and the operator ledger.
 */
function formatAmount(value: number): string {
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.ceil(value))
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
  busy: boolean
  horseSlug: string
  onRefresh: () => void
}

/**
 * Step 5 — the in-flow confirmation.
 *
 * A pending payment never claims ownership: the holding only appears once the
 * webhook has written the sale row. Two exits are always available.
 */
export function Step5Confirm({
  state,
  sessionId,
  sale,
  pendingNotice,
  errorMessage,
  busy,
  horseSlug,
  onRefresh,
}: Step5ConfirmProps) {
  const exits = (
    <div className="mt-6 flex flex-wrap gap-3">
      <Link
        href="/mystable"
        className="label-action inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-heading px-5 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
      >
        View MyStable
      </Link>
      <Link
        href={`/marketplace/${horseSlug}`}
        className="label-action inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-border/60 px-5 py-3 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
      >
        Back to horse
      </Link>
    </div>
  )

  if (state === 'complete' && sale !== null) {
    return (
      <section
        className="rounded-lg border border-border bg-surface p-5"
        aria-labelledby="confirm-heading"
      >
        <h2 id="confirm-heading" className="text-card-heading font-light leading-heading text-heading">
          Your stake is recorded
        </h2>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          The holding and your executed Investor Pack are ready in MyStable. The same record is
          available to the operator ledger.
        </p>

        <dl className="mt-5 divide-y divide-border border-y border-border">
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-spec text-muted-foreground">Contract reference</dt>
            <dd className="font-mono text-body font-medium break-all text-heading">
              {sale.contractId}
            </dd>
          </div>
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-spec text-muted-foreground">Your stake</dt>
            <dd className="font-mono text-body font-medium text-heading">
              {formatStake(sale.stake)}
            </dd>
          </div>
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-spec text-muted-foreground">Amount paid</dt>
            <dd className="font-mono text-body font-medium text-heading">
              {formatAmount(sale.amount)}
            </dd>
          </div>
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-spec text-muted-foreground">Investor Pack (PDS)</dt>
            <dd className="font-mono text-micro break-all text-heading">{sale.pdsHash}</dd>
          </div>
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-spec text-muted-foreground">Investor Pack (SA)</dt>
            <dd className="font-mono text-micro break-all text-heading">{sale.saHash}</dd>
          </div>
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-spec text-muted-foreground">Executed pack</dt>
            <dd className="font-mono text-micro break-all text-heading">
              {sale.executedPackPdfHash}
            </dd>
          </div>
        </dl>

        {exits}
      </section>
    )
  }

  if (state === 'settling') {
    return (
      <section
        className="rounded-lg border border-border bg-surface p-5"
        aria-labelledby="confirm-heading"
        aria-live="polite"
      >
        <span className="label-badge inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-3 py-1 uppercase text-heading">
          <span aria-hidden="true" className="block size-1.5 rounded-pill bg-edge" />
          Pending
        </span>
        <h2
          id="confirm-heading"
          className="mt-4 text-card-heading font-light leading-heading text-heading"
        >
          Your payment is settling
        </h2>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          {pendingNotice ??
            'Payment confirmation is pending from Stripe. This stake is pending settlement and is not recorded until the sale row is written.'}
        </p>
        {sessionId !== null ? (
          <p className="mt-4 font-mono text-micro text-muted-foreground">Session {sessionId}</p>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRefresh}
            disabled={busy}
            className="label-action inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-border/60 px-5 py-3 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"
          >
            {busy ? 'Checking…' : 'Refresh status'}
          </button>
        </div>

        {exits}
      </section>
    )
  }

  if (state === 'exception') {
    return (
      <section
        className="rounded-lg border border-destructive/40 bg-surface p-5"
        aria-labelledby="confirm-heading"
        role="alert"
      >
        <span className="inline-flex size-11 items-center justify-center rounded-pill border border-destructive/40 text-destructive">
          <AlertIcon />
        </span>
        <h2
          id="confirm-heading"
          className="mt-4 text-card-heading font-light leading-heading text-heading"
        >
          Your payment needs review
        </h2>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          We received a payment signal but could not finalise the holding record. Do not pay again.
          Evolution Stables has enough information to investigate.
        </p>
        {sessionId !== null ? (
          <p className="mt-4 font-mono text-micro text-muted-foreground">Session {sessionId}</p>
        ) : null}

        <div className="mt-5 flex items-start gap-3">
          <span className="mt-0.5 text-muted-foreground">
            <LockIcon />
          </span>
          <p className="text-body-small font-light leading-body text-muted-foreground">
            Your signed acceptance is kept while support reviews the payment.
          </p>
        </div>

        {exits}
      </section>
    )
  }

  return (
    <section
      className="rounded-lg border border-border bg-surface p-5"
      aria-labelledby="confirm-heading"
      aria-live="polite"
    >
      <span className="label-badge inline-flex items-center gap-2 rounded-pill border border-border bg-surface px-3 py-1 uppercase text-heading">
        <span aria-hidden="true" className="block size-1.5 rounded-pill bg-edge" />
        Confirming
      </span>
      <h2
        id="confirm-heading"
        className="mt-4 text-card-heading font-light leading-heading text-heading"
      >
        Confirming your purchase
      </h2>
      <p className="mt-2 text-body-small font-light leading-body text-ink">
        Stripe has returned you to Evolution Stables. The holding appears here only after the signed
        payment event has written the sale record.
      </p>
      {sessionId !== null ? (
        <p className="mt-4 font-mono text-micro text-muted-foreground">Session {sessionId}</p>
      ) : null}
      {errorMessage !== null ? (
        <div
          role="alert"
          className="mt-4 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3"
        >
          <p className="text-body-small font-medium text-destructive">{errorMessage}</p>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRefresh}
          disabled={busy}
          className="label-action inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-border/60 px-5 py-3 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"
        >
          {busy ? 'Checking…' : 'Refresh status'}
        </button>
      </div>

      {exits}
    </section>
  )
}
