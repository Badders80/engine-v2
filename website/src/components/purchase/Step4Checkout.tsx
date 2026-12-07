'use client'

import {
  formatMoney,
  formatStake,
  type PurchasePreview,
  type StakeQuote,
} from '../../lib/purchasePreview'
import { ACTION_CLASS, AlertIcon, LockIcon, SECONDARY_CLASS } from './purchaseUi'

export type Step4CheckoutProps = {
  offer: PurchasePreview['offer']
  quote: StakeQuote
  refundSentence: string
  paymentState: 'ready' | 'declined' | 'cancelled'
  checkoutMessage: string | null
  checkoutBusy: boolean
  payReady: boolean
  stalled: boolean
  checkoutUrl: string | null
  onPay: () => void
  onRetry: () => void
}

/**
 * Step 4 — the checkout gate.
 *
 * The commitment card, the engine-quoted figures, the Stripe trust badge and
 * the single white primary CTA. Nothing here reaches Stripe until the buyer
 * clicks that CTA.
 */
export function Step4Checkout({
  offer,
  quote,
  refundSentence,
  paymentState,
  checkoutMessage,
  checkoutBusy,
  payReady,
  stalled,
  checkoutUrl,
  onPay,
  onRetry,
}: Step4CheckoutProps) {
  return (
    <section
      className="rounded-lg border border-border bg-surface p-5"
      aria-labelledby="payment-heading"
    >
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

      {checkoutMessage !== null && checkoutMessage !== '' ? (
        <div
          role="alert"
          className="mt-5 rounded-sm border border-destructive/40 bg-destructive/10 p-4"
        >
          <p className="text-body font-medium text-destructive">
            <span className="inline-flex items-center gap-2">
              <AlertIcon />
              Checkout could not open
            </span>
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">{checkoutMessage}</p>
        </div>
      ) : null}

      {paymentState !== 'ready' ? (
        <div
          role="alert"
          className="mt-5 rounded-sm border border-destructive/40 bg-destructive/10 p-4"
        >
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

      {stalled ? (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-gold/40 bg-raised p-5"
        >
          <p className="text-body font-medium text-heading">
            Stripe Checkout is taking longer than expected
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            Nothing has been charged. Retry the checkout, or open the session we created for you.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={onRetry} className={SECONDARY_CLASS}>
              Retry checkout
            </button>
            {checkoutUrl !== null ? (
              <a
                href={checkoutUrl}
                target="_blank"
                rel="noreferrer"
                className={SECONDARY_CLASS}
              >
                Open Stripe Checkout ↗
              </a>
            ) : null}
          </div>
        </div>
      ) : null}

      <dl className="mt-5 divide-y divide-border border-y border-border">
        <div className="flex items-end justify-between gap-4 py-3">
          <dt className="label-spec text-muted-foreground">Your stake</dt>
          <dd className="font-mono text-body font-medium text-heading">
            {formatStake(quote.stake)}
          </dd>
        </div>
        <div className="flex items-end justify-between gap-4 py-3">
          <dt className="label-spec text-muted-foreground">Initial payment</dt>
          <dd className="font-mono text-section-heading font-light leading-none tracking-tight text-heading">
            {formatMoney(quote.initialNzd)}
          </dd>
        </div>
        <div className="flex items-end justify-between gap-4 py-3">
          <dt className="label-spec text-muted-foreground">Monthly from month three</dt>
          <dd className="font-mono text-body font-medium text-heading">
            {formatMoney(quote.monthlyNzd)}
          </dd>
        </div>
        <div className="flex items-end justify-between gap-4 py-3">
          <dt className="label-spec text-muted-foreground">Investor split</dt>
          <dd className="font-mono text-body font-medium text-heading">{offer.investorSplit}%</dd>
        </div>
      </dl>

      <p className="mt-5 text-body-small font-light leading-body text-ink">{refundSentence}</p>

      <div className="mt-5 rounded-lg border border-border bg-raised p-4">
        <p className="label-eyebrow text-muted-foreground">Secure Checkout by Stripe</p>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          256-bit encrypted checkout. No financial credentials are stored on Evolution servers.
        </p>
      </div>

      <div className="mt-5 flex items-start gap-3">
        <span className="mt-0.5 text-muted-foreground">
          <LockIcon />
        </span>
        <p className="text-body-small font-light leading-body text-muted-foreground">
          Card details are entered on Stripe&apos;s secure hosted page. Evolution Stables does not
          receive or store them.
        </p>
      </div>

      <button
        type="button"
        onClick={onPay}
        disabled={checkoutBusy || !payReady}
        className={`${ACTION_CLASS} mt-6`}
      >
        {checkoutBusy ? 'Opening checkout…' : `Pay ${formatMoney(quote.initialNzd)}`}
      </button>
    </section>
  )
}
