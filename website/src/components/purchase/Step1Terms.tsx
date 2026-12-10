import {
  formatMoney,
  formatStake,
  stakeEquals,
  type PurchasePreview,
  type StakeQuote,
} from '../../lib/purchasePreview'

export type Step1TermsProps = {
  ladder: number[]
  offer: PurchasePreview['offer']
  refundSentence: string
  selectedStake: number
  quote: StakeQuote
  stakeUpdating: boolean
  onSelectStake: (index: number) => void
}

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 2.5 4 5v5c0 3.6 2.4 6.6 6 7.5 3.6-.9 6-3.9 6-7.5V5l-6-2.5Z"
      />
    </svg>
  )
}

/**
 * Step 1 — commercial terms.
 *
 * A pure view: the price and stake cards, the four engine-quoted rows, and the
 * syndicate governance card. Every figure comes from the engine quote; this
 * component computes nothing.
 *
 * The composition follows DESIGN.md's Step 1 contract — a two-up card grid, the
 * four-row figure list, and the governance card — so the sheet body reads the
 * same at every step.
 */
export function Step1Terms({
  ladder,
  offer,
  refundSentence,
  selectedStake,
  quote,
  stakeUpdating,
  onSelectStake,
}: Step1TermsProps) {
  const lastIndex = ladder.length - 1
  const currentIndex = Math.max(
    0,
    ladder.findIndex((value) => stakeEquals(value, selectedStake)),
  )
  const maximumStake = offer.maximumStake ?? offer.remainingStake

  function go(index: number) {
    onSelectStake(index)
  }

  return (
    <section className="mx-auto w-full max-w-[416px]" aria-labelledby="investment-terms-heading">
      <h2 id="investment-terms-heading" className="sr-only">
        Investment terms for {offer.horseName}
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-raised p-4">
          <p className="label-action text-status-active">Price</p>
          <p className="mt-3 flex items-baseline gap-1">
            <span className="tabular-nums text-card-heading font-light leading-none text-heading">
              {formatMoney(quote.monthlyNzd)}
            </span>
            <span className="text-body-small font-light leading-none text-muted-foreground">
              NZD
            </span>
          </p>
          <p className="mt-3 text-micro font-light leading-body text-muted-foreground">
            Per month, for a {formatStake(selectedStake)} stake
          </p>
        </div>

        <div className="rounded-lg border border-border bg-raised p-4">
          <p className="label-action text-status-active">Your stake</p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => go(Math.max(0, currentIndex - 1))}
              disabled={stakeUpdating || currentIndex === 0}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-pill border border-border/60 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:opacity-45"
              aria-label="Decrease stake"
            >
              −
            </button>
            <p
              className="tabular-nums text-card-heading font-light leading-none text-heading"
              aria-live="polite"
            >
              {formatStake(selectedStake)}
            </p>
            <button
              type="button"
              onClick={() => go(Math.min(lastIndex, currentIndex + 1))}
              disabled={stakeUpdating || currentIndex === lastIndex}
              className="flex min-h-11 min-w-11 items-center justify-center rounded-pill border border-border/60 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:opacity-45"
              aria-label="Increase stake"
            >
              +
            </button>
          </div>
          <p className="mt-3 text-micro font-light leading-body text-muted-foreground">
            Min {formatStake(offer.minimumStake)} · Max {formatStake(maximumStake)}
          </p>
        </div>
      </div>

      <dl className="mt-6">
        <div className="flex items-end justify-between gap-4 border-b border-border py-3">
          <dt>
            <p className="label-eyebrow text-muted-foreground">Initial Payment</p>
            <p className="mt-1 text-micro font-light leading-body text-muted-foreground">
              Five months upfront — three months deposit reserve plus two months prepaid
            </p>
          </dt>
          <dd className="shrink-0 text-right">
            <p className="flex items-baseline justify-end gap-1">
              <span className="tabular-nums text-card-heading font-medium leading-none text-heading">
                {formatMoney(quote.initialNzd)}
              </span>
              <span className="text-body-small font-light leading-none text-muted-foreground">
                NZD
              </span>
            </p>
          </dd>
        </div>
        <div className="flex items-end justify-between gap-4 border-b border-border py-3">
          <dt>
            <p className="label-eyebrow text-muted-foreground">Monthly thereafter</p>
            <p className="mt-1 text-micro font-light leading-body text-muted-foreground">
              Billed monthly on the 1st starting Month 3
            </p>
          </dt>
          <dd className="shrink-0 text-right">
            <p className="flex items-baseline justify-end gap-1">
              <span className="tabular-nums text-card-heading font-medium leading-none text-heading">
                {formatMoney(quote.monthlyNzd)}
              </span>
              <span className="text-body-small font-light leading-none text-muted-foreground">
                NZD
              </span>
            </p>
          </dd>
        </div>
        <div className="flex items-end justify-between gap-4 border-b border-border py-3">
          <dt>
            <p className="label-eyebrow text-muted-foreground">Lease Term</p>
          </dt>
          <dd className="shrink-0 text-right">
            <p className="tabular-nums text-body font-medium leading-none text-heading">
              {offer.campaignEnd}
            </p>
          </dd>
        </div>
        <div className="flex items-end justify-between gap-4 py-3">
          <dt>
            <p className="label-action text-muted-foreground">Investor Return</p>
            <p className="mt-1 text-micro font-light leading-body text-muted-foreground">
              of stakes won, from official NZTR results
            </p>
          </dt>
          <dd className="shrink-0 text-right">
            <p className="flex items-baseline justify-end gap-1">
              <span className="tabular-nums text-card-heading font-medium leading-none text-status-active">
                {offer.investorSplit}%
              </span>
              <span className="label-action text-status-active">
                Gross Stakes
              </span>
            </p>
          </dd>
        </div>
      </dl>

      <div className="mt-4 rounded-lg border border-border bg-raised p-4">
        <p className="label-eyebrow flex items-center gap-2 text-heading">
          <ShieldIcon />
          Syndicate Governance
        </p>
        <p className="mt-3 text-body-small font-light leading-body text-ink">
          Fixed monthly payment with no surprise capital calls.
        </p>
        <p className="mt-2 text-body-small font-light leading-body text-ink">{refundSentence}</p>
        {offer.retailPerPercentMonth !== undefined ? (
          <p className="mt-3 text-micro font-light leading-body text-muted-foreground">
            {formatMoney(offer.retailPerPercentMonth)} per 1% per month retail rate
          </p>
        ) : null}
        <p className="mt-3 text-micro font-light leading-body text-muted-foreground">
          Evolution Stables is an NZTR-authorised syndicator.
        </p>
      </div>
    </section>
  )
}
