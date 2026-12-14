'use client'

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
import { ExclamationIcon, PURCHASE_PANEL_CLASS, StripeAttribution } from './purchaseUi'

export type Step4CheckoutProps = {
  offer: PurchasePreview['offer']
  quote: StakeQuote
  paymentState: 'ready' | 'declined' | 'cancelled'
  checkoutFailed: boolean
  checkoutBusy: boolean
  stalled: boolean
  checkoutUrl: string | null
}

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

function nextNzMonthYearLabel(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-NZ', {
    timeZone: 'Pacific/Auckland',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(now)
  const nzMonth = Number(parts.find((part) => part.type === 'month')?.value)
  const nzYear = Number(parts.find((part) => part.type === 'year')?.value)
  const nextMonth = SHORT_MONTHS[nzMonth % 12]
  const nextYear = nzMonth === 12 ? nzYear + 1 : nzYear
  return `${nextMonth} ${nextYear}`
}

function supportHref(offer: PurchasePreview['offer'], quote: StakeQuote): string {
  const subject = `Payment help — ${offer.horseName}`
  const body = [
    `Horse: ${offer.horseName}`,
    `Stake: ${formatStake(quote.stake)}`,
    'Please contact me to discuss.',
  ].join('\n\n')
  return `mailto:info@evolutionstables.nz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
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
  checkoutFailed,
  checkoutBusy,
  stalled,
  checkoutUrl,
}: Step4CheckoutProps) {
  const opening = checkoutBusy
  const recovering = !opening && (checkoutFailed || stalled || paymentState !== 'ready')
  const support = supportHref(offer, quote)
  const nextMonthYear = nextNzMonthYearLabel()

  if (recovering) {
    return (
      <section
        className="mx-auto flex min-h-full w-full max-w-[416px] flex-col items-center justify-center gap-5 text-center"
        aria-labelledby="payment-heading"
      >
        <span className="inline-flex size-14 items-center justify-center rounded-pill bg-status-pending/15 text-status-pending">
          <ExclamationIcon />
        </span>

        <div role="status">
          <h2
            id="payment-heading"
            className="text-card-heading font-light leading-heading text-heading"
          >
            {step4Copy.recoveryHeading}
          </h2>
          <p className="mx-auto mt-3 max-w-xs text-body-small font-light leading-body text-ink">
            {step4Copy.recoveryBody}
          </p>
        </div>

        {stalled && checkoutUrl !== null ? (
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center text-body-small font-medium text-heading underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            {step4Copy.stalledAction}
          </a>
        ) : null}

        <div className="mt-1 flex w-full max-w-xs flex-col gap-2">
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
      </section>
    )
  }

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
          {step4Copy.introduction}
        </p>
      </div>

      <div className={PURCHASE_PANEL_CLASS}>
        <p className="text-body font-medium text-heading">{offer.horseName}</p>
        <dl className="mt-3 divide-y divide-border border-t border-border">
          <FigureRow
            variant="heading"
            label={step4Copy.yourStake}
            value={<span className="tabular-nums text-body font-medium text-heading">{formatStake(quote.stake)}</span>}
          />
          <FigureRow
            variant="heading"
            label={step4Copy.investorReturn}
            value={
              <span className="tabular-nums text-body font-medium text-heading">
                {formatWholePercent(offer.investorSplit)}
              </span>
            }
          />
          <FigureRow
            variant="heading"
            label={step4Copy.leaseExpiry}
            value={<span className="tabular-nums text-body font-medium text-heading">{offer.campaignEnd}</span>}
          />
        </dl>
        <dl className="grid grid-cols-2 gap-4 border-t border-border pt-4">
          <div>
            <dt className="label-action text-spot-mint">{step4Copy.initialPayment}</dt>
            <dd className="mt-2">
              <MoneyFigure value={quote.initialNzd} />
            </dd>
            <dd className="mt-1.5 text-caption font-light leading-body text-muted-foreground">
              {step4Copy.gstIncluded}
            </dd>
          </div>
          <div>
            <dt className="label-action text-spot-mint">{step4Copy.monthlyThereafter}</dt>
            <dd className="mt-2">
              <MoneyFigure value={quote.monthlyNzd} />
            </dd>
            <dd className="mt-1.5 text-caption font-light leading-body text-muted-foreground">
              {step4Copy.startingFirstOf(nextMonthYear)}
            </dd>
          </div>
        </dl>
      </div>

      <StripeAttribution
        testId="stripe-payment-attribution"
        heading={step4Copy.providerHeading}
        body={step4Copy.providerBody}
      />

      {!opening ? (
        <p className="text-center text-body-small font-light text-ink">
          {step4Copy.supportPrompt}{' '}
          <a
            href={support}
            className="text-heading underline underline-offset-2 transition-colors duration-hover hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            {step4Copy.supportAction}
          </a>
        </p>
      ) : null}
    </section>
  )
}
