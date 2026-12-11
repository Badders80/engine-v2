import React from 'react'

/**
 * The purchase surface's shared treatments.
 *
 * Both live here so the journey shell and the extracted step views cannot drift
 * apart: the primary is white solid, the secondary is the outline variant, and
 * the icons they share are defined once. Money figures share one size and one unit.
 */

import { formatFigure } from '../../lib/purchasePreview'

const MONEY_FIGURE_CLASS =
  'tabular-nums text-section-heading font-light leading-none tracking-tight text-heading'

export function MoneyFigure({ value }: { value: number }) {
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className={MONEY_FIGURE_CLASS}>{formatFigure(value)}</span>
      <span className="text-body-small font-light leading-none text-muted-foreground">NZD</span>
    </span>
  )
}

export const ACTION_CLASS =
  'label-action inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-heading px-6 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

export const SECONDARY_CLASS =
  'label-action inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-border/60 px-5 py-3 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

export function AlertIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 3 18 17H2L10 3Z" />
      <path strokeLinecap="round" d="M10 8v4" />
      <circle cx="10" cy="14.5" r=".6" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <rect x="4" y="8" width="12" height="9" rx="2" />
      <path strokeLinecap="round" d="M7 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  )
}
