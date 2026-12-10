'use client'

import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import {
  formatMoney,
  formatStake,
  type PurchasePreview,
  type StakeQuote,
} from '../../lib/purchasePreview'
import { SECONDARY_CLASS } from './purchaseUi'

export type Step4CheckoutProps = {
  offer: PurchasePreview['offer']
  quote: StakeQuote
  refundSentence: string
  paymentState: 'ready' | 'declined' | 'cancelled'
  checkoutMessage: string | null
  checkoutBusy: boolean
  stalled: boolean
  checkoutUrl: string | null
}

function supportHref(offer: PurchasePreview['offer'], quote: StakeQuote): string {
  const subject = `Payment help — ${offer.horseName}`
  const body = [
    `I'd like help completing the payment for ${formatStake(quote.stake)} of ${offer.horseName}.`,
    'No payment was taken.',
    'Please contact me to discuss.',
  ].join('\n\n')
  return `mailto:support@evolutionstables.nz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

/**
 * Step 4 — the checkout gate.
 *
 * The buyer sees the commitment and provider attribution before any handoff.
 * The pinned sheet footer owns Pay/Try again; this view owns context, recovery
 * and secondary exits.
 */
export function Step4Checkout({
  offer,
  quote,
  refundSentence,
  paymentState,
  checkoutMessage,
  checkoutBusy,
  stalled,
  checkoutUrl,
}: Step4CheckoutProps) {
  const opening = checkoutBusy
  const recovering =
    !opening && (checkoutMessage !== null || stalled || paymentState !== 'ready')
  const support = supportHref(offer, quote)

  return (
    <section
      className="mx-auto flex min-h-full w-full max-w-[416px] flex-col justify-center gap-4"
      aria-labelledby="payment-heading"
    >
      <div className="text-center">
        <h2
          id="payment-heading"
          className="text-card-heading font-light leading-heading text-heading"
        >
          Pay the initial amount
        </h2>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          Payment opens in Stripe&apos;s hosted checkout. Your selected stake is reserved while the
          session is open.
        </p>
      </div>

      {recovering ? (
        <div className="rounded-lg border border-status-pending/40 bg-raised p-5">
          <div role="status">
            <p className="text-body font-medium text-status-pending">Payment wasn’t completed</p>
            <p className="mt-2 text-body-small font-light leading-body text-ink">
              No payment was taken.
            </p>
            <p className="mt-2 text-body-small font-light leading-body text-ink">
              You can try again, or contact Evolution Stables for help.
            </p>
            {checkoutMessage !== null && checkoutMessage !== '' ? (
              <p className="mt-3 text-micro font-light leading-body text-ink">{checkoutMessage}</p>
            ) : null}
          </div>
          {stalled && checkoutUrl !== null ? (
            <a
              href={checkoutUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex min-h-11 items-center text-body-small font-medium text-heading underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              Open Stripe Checkout
            </a>
          ) : null}
          <div className="mt-4 grid gap-2">
            <a href={support} className={SECONDARY_CLASS}>
              Contact Evolution Stables
            </a>
            <Link
              href="/marketplace"
              className="inline-flex min-h-11 items-center justify-center text-body-small font-light text-ink underline underline-offset-2 transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              Return to Marketplace
            </Link>
          </div>
        </div>
      ) : null}

      <div className="rounded-lg border border-border bg-raised p-4">
        <p className="text-body font-medium text-heading">{offer.horseName}</p>
        <dl className="mt-3 divide-y divide-border border-y border-border">
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-action text-muted-foreground">Your stake</dt>
            <dd className="tabular-nums text-body font-medium text-heading">{formatStake(quote.stake)}</dd>
          </div>
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-action text-muted-foreground">Initial payment</dt>
            <dd className="tabular-nums text-section-heading font-light leading-none tracking-tight text-heading">
              {formatMoney(quote.initialNzd)}
            </dd>
          </div>
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-action text-muted-foreground">Monthly from month three</dt>
            <dd className="tabular-nums text-body font-medium text-heading">
              {formatMoney(quote.monthlyNzd)}
            </dd>
          </div>
          <div className="flex items-end justify-between gap-4 py-3">
            <dt className="label-action text-muted-foreground">Investor split</dt>
            <dd className="tabular-nums text-body font-medium text-heading">{offer.investorSplit}%</dd>
          </div>
        </dl>
        <p className="mt-4 text-body-small font-light leading-body text-ink">{refundSentence}</p>
      </div>

      <div className="rounded-lg border border-border bg-raised p-4">
        <Image
          src="/brand/providers/stripe-wordmark.svg"
          alt=""
          aria-hidden="true"
          width={120}
          height={50}
          unoptimized
          className="h-5 w-auto"
        />
        <p className="mt-3 text-body font-medium text-heading">Payments processed by Stripe</p>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          Card details are entered on Stripe’s hosted checkout. Evolution Stables does not receive
          or store them.
        </p>
      </div>

      {!opening && !recovering ? (
        <p className="text-center text-body-small font-light text-ink">
          Having trouble paying?{' '}
          <a
            href={support}
            className="text-heading underline underline-offset-2 transition-colors duration-hover hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            Contact Evolution Stables
          </a>
        </p>
      ) : null}
    </section>
  )
}
