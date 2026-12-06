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

/**
 * Step 1 — commercial terms.
 *
 * A pure view: the stake stepper, the four engine-quoted rows, and the
 * syndicate governance card. Every figure comes from the engine quote; this
 * component computes nothing.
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
  const quickPicks = [...new Set([0, 1, Math.min(4, lastIndex), lastIndex])]

  function go(index: number) {
    onSelectStake(index)
  }

  return (
    <section
      className="rounded-lg border border-border bg-surface p-5"
      aria-labelledby="investment-terms-heading"
    >
      <h2
        id="investment-terms-heading"
        className="text-card-heading font-light leading-heading text-heading"
      >
        Choose the size of your commitment
      </h2>
      <p className="mt-2 text-body-small font-light leading-body text-ink">
        The rate is fixed per 1% of the horse. Your monthly amount and initial payment move with
        the stake.
      </p>
      <p className="mt-2 label-spec text-muted-foreground">
        {formatStake(offer.minimumStake)} minimum · {formatStake(offer.step)} steps ·{' '}
        {formatStake(offer.remainingStake)} available
      </p>

      <div className="mt-5 flex items-center justify-between gap-4 border-y border-border py-5">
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
          <p className="font-mono text-display font-light leading-none tracking-display text-heading">
            {formatStake(selectedStake)}
          </p>
          <p className="mt-2 text-micro font-light text-muted-foreground">
            {stakeUpdating ? 'Updating quote…' : 'of the horse'}
          </p>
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

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Quick stake choices">
        {quickPicks
          .filter((index) => index >= 0 && index < ladder.length)
          .map((index) => {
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

      <dl className="mt-5 divide-y divide-border border-y border-border">
        <div className="flex items-end justify-between gap-4 py-3">
          <dt className="label-spec text-muted-foreground">Initial payment</dt>
          <dd className="text-right">
            <p className="font-mono text-card-heading font-medium text-heading">
              {formatMoney(quote.initialNzd)}
            </p>
            <p className="mt-1 text-micro font-light text-muted-foreground">
              Five months upfront — three months deposit reserve plus two months prepaid
            </p>
          </dd>
        </div>
        <div className="flex items-end justify-between gap-4 py-3">
          <dt className="label-spec text-muted-foreground">Monthly thereafter</dt>
          <dd className="text-right">
            <p className="font-mono text-card-heading font-medium text-heading">
              {formatMoney(quote.monthlyNzd)}
            </p>
            <p className="mt-1 text-micro font-light text-muted-foreground">
              Billed monthly on the 1st starting Month 3
            </p>
          </dd>
        </div>
        <div className="flex items-end justify-between gap-4 py-3">
          <dt className="label-spec text-muted-foreground">Lease period</dt>
          <dd className="font-mono text-body font-medium text-heading">{offer.campaignEnd}</dd>
        </div>
        <div className="flex items-end justify-between gap-4 py-3">
          <dt className="label-spec text-muted-foreground">Distribution share</dt>
          <dd className="text-right">
            <p className="font-mono text-body font-medium text-heading">{offer.investorSplit}%</p>
            <p className="mt-1 text-micro font-light text-muted-foreground">
              of stakes won, from official NZTR results
            </p>
          </dd>
        </div>
      </dl>

      <div className="mt-5 rounded-lg border border-border bg-raised p-5">
        <p className="label-eyebrow text-muted-foreground">Syndicate governance</p>
        <p className="mt-3 text-body-small font-light leading-body text-ink">
          Fixed monthly payment with no surprise capital calls.
        </p>
        <p className="mt-2 text-body-small font-light leading-body text-ink">{refundSentence}</p>
        {offer.retailPerPercentMonth !== undefined ? (
          <p className="mt-3 label-spec text-muted-foreground">
            {formatMoney(offer.retailPerPercentMonth)} per 1% per month retail rate
          </p>
        ) : null}
        <p className="mt-4 label-spec text-muted-foreground">
          Evolution Stables is an NZTR-authorised syndicator.
        </p>
      </div>
    </section>
  )
}
