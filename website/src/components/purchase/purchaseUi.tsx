import React from 'react'

/**
 * The purchase surface's shared treatments, delegated to the design-system
 * primitives in `components/ui/` so primary/secondary buttons and money figures
 * stay locked to DESIGN.md §8 across every step.
 */

import { BUTTON_GHOST_CLASS, BUTTON_SOLID_CLASS } from '../ui/Button'
import { MoneyFigure } from '../ui/FigureRow'

export { MoneyFigure }

export const ACTION_CLASS = `${BUTTON_SOLID_CLASS} w-full`

export const SECONDARY_CLASS = BUTTON_GHOST_CLASS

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
