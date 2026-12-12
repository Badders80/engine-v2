'use client'

import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { step4Copy } from '../../content/purchase'
import {
  formatStake,
  formatWholePercent,
  type PurchasePreview,
  type StakeQuote,
} from '../../lib/purchasePreview'
import { Button } from '../ui/Button'
import { FigureRow, MoneyFigure } from '../ui/FigureRow'

export type Step4CheckoutProps = {
  offer: PurchasePreview['offer']
  quote: StakeQuote
  paymentState: 'ready' | 'declined' | 'cancelled'
  checkoutMessage: string | null
  checkoutBusy: boolean
  stalled: boolean
  checkoutUrl: string | null
}

function supportHref(offer: PurchasePreview['offer'], quote: StakeQuote): string {
  const subject = `Payment help — ${offer.horseName}`
  const body = [
    `Horse: ${offer.horseName}`,
    `Stake: ${formatStake(quote.stake)}`,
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
          {step4Copy.heading}
        </h2>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          {step4Copy.introduction(formatStake(quote.stake))}
        </p>
      </div>

      {recovering ? (
        <div className="rounded-lg border border-status-pending/40 bg-raised p-5">
          <div role="status">
            <p className="text-body font-medium text-status-pending">{step4Copy.recoveryHeading}</p>
            <p className="mt-2 text-body-small font-light leading-body text-ink">
              {step4Copy.recoveryBody}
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
              {step4Copy.stalledAction}
            </a>
          ) : null}
          <div className="mt-4 grid gap-2">
            <Button variant="ghost" href={support}>
              {step4Copy.helpAction}
            </Button>
            <Link
              href="/marketplace"
              className="inline-flex min-h-11 items-center justify-center text-body-small font-light text-ink underline underline-offset-2 transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              {step4Copy.returnAction}
            </Link>
          </div>
          <p className="mt-2 text-center text-micro font-light leading-body text-muted-foreground">
            <a href={`mailto:${step4Copy.supportEmail}`} className="underline underline-offset-2">
              {step4Copy.supportEmail}
            </a>
          </p>
        </div>
      ) : null}

      <div className="rounded-lg border border-border bg-raised p-4">
        <p className="text-body font-medium text-heading">{offer.horseName}</p>
        <dl className="mt-3 divide-y divide-border border-y border-border">
          <FigureRow
            variant="return"
            label={step4Copy.yourStake}
            value={<span className="tabular-nums text-body font-medium text-heading">{formatStake(quote.stake)}</span>}
          />
          <FigureRow
            variant="return"
            label={step4Copy.investorReturn}
            value={
              <span className="tabular-nums text-section-heading font-light leading-none tracking-tight text-heading">
                {formatWholePercent(offer.investorSplit)}
              </span>
            }
          />
          <FigureRow
            variant="return"
            label={step4Copy.leaseExpiry}
            value={<span className="tabular-nums text-body font-medium text-heading">{offer.campaignEnd}</span>}
          />
          <FigureRow
            variant="action-heading"
            label={`${step4Copy.initialPayment} · ${step4Copy.gstIncluded}`}
            value={<MoneyFigure value={quote.initialNzd} />}
          />
          <FigureRow
            variant="action-heading"
            label={`${step4Copy.monthlyThereafter} · ${step4Copy.fromNextMonth}`}
            value={<MoneyFigure value={quote.monthlyNzd} />}
          />
        </dl>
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
        <p className="mt-3 text-body font-medium text-heading">{step4Copy.providerHeading}</p>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          {step4Copy.providerBody}
        </p>
      </div>

      {!opening && !recovering ? (
        <>
          <p className="text-center text-body-small font-light text-ink">
            {step4Copy.supportPrompt}{' '}
            <a
              href={support}
              className="text-heading underline underline-offset-2 transition-colors duration-hover hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              {step4Copy.supportAction}
            </a>
          </p>
          <p className="text-center text-micro font-light leading-body text-muted-foreground">
            <a href={`mailto:${step4Copy.supportEmail}`} className="underline underline-offset-2">
              {step4Copy.supportEmail}
            </a>
          </p>
        </>
      ) : null}
    </section>
  )
}
