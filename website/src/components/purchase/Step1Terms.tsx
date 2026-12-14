'use client'

import React, { useEffect, useState } from 'react'

import { step1Copy } from '../../content/purchase'
import {
  formatStake,
  formatWholePercent,
  nextNzMonthYearLabel,
  stakeEquals,
  type PurchasePreview,
  type StakeQuote,
} from '../../lib/purchasePreview'
import { FigureRow, MONEY_FIGURE_CLASS, MoneyFigure } from '../ui/FigureRow'

export type Step1TermsProps = {
  ladder: number[]
  offer: PurchasePreview['offer']
  selectedStake: number
  quote: StakeQuote
  remainingLeaseMonths: number | null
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

function nearestLadderIndex(ladder: number[], raw: number): number {
  let best = 0
  let bestDistance = Number.POSITIVE_INFINITY
  for (let i = 0; i < ladder.length; i += 1) {
    const distance = Math.abs(ladder[i] - raw)
    if (distance < bestDistance) {
      bestDistance = distance
      best = i
    }
  }
  return best
}

/**
 * Step 1 — commercial terms.
 *
 * A pure view: the price and stake cards (with `+` / `−` steppers and click-to-type
 * stake editing), the four engine-quoted FigureRow lines, and the syndicate
 * governance card. Every figure comes from the engine quote; this component
 * performs no pricing math.
 */
export function Step1Terms({
  ladder,
  offer,
  selectedStake,
  quote,
  remainingLeaseMonths,
  stakeUpdating,
  onSelectStake,
}: Step1TermsProps) {
  const lastIndex = ladder.length - 1
  const currentIndex = Math.max(
    0,
    ladder.findIndex((value) => stakeEquals(value, selectedStake)),
  )
  const maximumStake = offer.maximumStake ?? offer.remainingStake
  const formattedStake = formatStake(selectedStake)
  const nextMonthYear = nextNzMonthYearLabel()
  const [editingStake, setEditingStake] = useState(false)
  const [stakeDraft, setStakeDraft] = useState(() => formattedStake.replace('%', ''))

  useEffect(() => {
    if (!editingStake) {
      setStakeDraft(formattedStake.replace('%', ''))
    }
  }, [editingStake, formattedStake])

  function go(index: number) {
    onSelectStake(index)
  }

  function commitTypedStake(rawText: string) {
    const cleaned = rawText.replace('%', '').replace(',', '.').trim()
    setEditingStake(false)
    if (cleaned === '' || ladder.length === 0) {
      setStakeDraft(formattedStake.replace('%', ''))
      return
    }
    const parsed = Number.parseFloat(cleaned)
    if (!Number.isFinite(parsed)) {
      setStakeDraft(formattedStake.replace('%', ''))
      return
    }
    const clamped = Math.min(maximumStake, Math.max(offer.minimumStake, parsed))
    const targetIndex = nearestLadderIndex(ladder, clamped)
    if (targetIndex !== currentIndex) {
      go(targetIndex)
    } else {
      setStakeDraft(formattedStake.replace('%', ''))
    }
  }

  return (
    <section className="mx-auto w-full max-w-[416px]" aria-labelledby="investment-terms-heading">
      <h2 id="investment-terms-heading" className="sr-only">
        {step1Copy.pageHeading(offer.horseName)}
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col justify-between rounded-md border border-border bg-raised p-4">
          <p className="label-eyebrow text-muted-foreground">{step1Copy.monthlyFeeLabel}</p>
          <p className="mt-2 flex min-h-11 items-center">
            <MoneyFigure value={quote.monthlyNzd} />
          </p>
          <p className="mt-2 text-caption font-light leading-body text-muted-foreground">
            {step1Copy.perMonthForStake(formattedStake)}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-md border border-border bg-raised p-4">
          <p className="label-eyebrow text-muted-foreground">{step1Copy.stakeLabel}</p>
          <div className="mt-2 flex min-h-11 items-center justify-between gap-1">
            <button
              type="button"
              onClick={() => go(Math.max(0, currentIndex - 1))}
              disabled={stakeUpdating || currentIndex === 0}
              className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-transparent bg-border text-body font-normal text-heading transition-[border-color,color,scale] duration-hover hover:border-edge/40 active:scale-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"
              aria-label={step1Copy.decreaseStakeAria}
            >
              −
            </button>

            {editingStake ? (
              <input
                type="text"
                inputMode="decimal"
                aria-label={step1Copy.enterStakeAria}
                autoFocus
                value={stakeDraft}
                onChange={(event) => setStakeDraft(event.target.value)}
                onBlur={() => commitTypedStake(stakeDraft)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    commitTypedStake(stakeDraft)
                  }
                  if (event.key === 'Escape') {
                    event.preventDefault()
                    setStakeDraft(formattedStake.replace('%', ''))
                    setEditingStake(false)
                  }
                }}
                className={`min-h-11 w-24 rounded-sm border border-border bg-surface px-1 text-center ${MONEY_FIGURE_CLASS} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge`}
              />
            ) : (
              <button
                type="button"
                disabled={stakeUpdating}
                onClick={() => {
                  setStakeDraft(formattedStake.replace('%', ''))
                  setEditingStake(true)
                }}
                aria-label={step1Copy.editStakeAria}
                aria-live="polite"
                className={`min-h-11 rounded-sm px-1 ${MONEY_FIGURE_CLASS} transition-colors duration-hover hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45`}
              >
                {formattedStake}
              </button>
            )}

            <button
              type="button"
              onClick={() => go(Math.min(lastIndex, currentIndex + 1))}
              disabled={stakeUpdating || currentIndex === lastIndex}
              className="flex size-7 shrink-0 items-center justify-center rounded-sm border border-transparent bg-border text-body font-normal text-heading transition-[border-color,color,scale] duration-hover hover:border-edge/40 active:scale-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"
              aria-label={step1Copy.increaseStakeAria}
            >
              +
            </button>
          </div>
          <p className="mt-2 text-caption font-light leading-body text-muted-foreground">
            {step1Copy.minimumStake(formatStake(offer.minimumStake))} · {step1Copy.maximumStake(formatStake(maximumStake))}
          </p>
        </div>
      </div>

      <dl className="mt-6 divide-y divide-border border-y border-border">
        <FigureRow
          variant="detail"
          label={step1Copy.initialPaymentLabel}
          description={step1Copy.initialPaymentDescription}
          value={<MoneyFigure size="inline" value={quote.initialNzd} />}
        />
        <FigureRow
          variant="detail"
          label={step1Copy.monthlyThereafterLabel}
          description={step1Copy.monthlyThereafterDescription(nextMonthYear)}
          value={<MoneyFigure size="inline" value={quote.monthlyNzd} />}
        />
        <FigureRow
          variant="detail"
          label={step1Copy.leaseExpiryLabel}
          description={
            remainingLeaseMonths === null
              ? undefined
              : step1Copy.finishesIn(remainingLeaseMonths)
          }
          value={
            <p className="tabular-nums text-body font-medium leading-heading text-heading">
              {offer.campaignEnd}
            </p>
          }
        />
        <FigureRow
          variant="detail"
          label={step1Copy.investorReturnLabel}
          description={step1Copy.investorReturnDescription}
          value={
            <span className="tabular-nums text-body font-medium leading-heading text-spot-mint">
              {step1Copy.investorReturnValue(formatWholePercent(offer.investorSplit))}
            </span>
          }
        />
      </dl>

      <div className="mt-4 rounded-md border border-border bg-raised p-4">
        <p className="label-eyebrow flex items-center gap-2 text-heading">
          <ShieldIcon />
          {step1Copy.governanceHeading}
        </p>
        {step1Copy.governanceBody.map((paragraph) => (
          <p key={paragraph} className="mt-2 text-body-small font-light leading-body text-ink">
            {paragraph}
          </p>
        ))}
        <p className="mt-3 text-caption font-light leading-body text-muted-foreground">
          {step1Copy.governanceAuthority}
        </p>
      </div>
    </section>
  )
}
