import Image from 'next/image'
import React from 'react'

/**
 * The purchase surface's shared treatments, delegated to the design-system
 * primitives in `components/ui/` so primary/secondary buttons, raised panels,
 * provider attribution and money figures stay locked to DESIGN.md across every step.
 */

import { BUTTON_GHOST_CLASS, BUTTON_SOLID_CLASS } from '../ui/Button'
import { MoneyFigure } from '../ui/FigureRow'

export { MoneyFigure }

export const ACTION_CLASS = `${BUTTON_SOLID_CLASS} w-full`

export const SECONDARY_CLASS = BUTTON_GHOST_CLASS

export const PURCHASE_PANEL_CLASS = 'rounded-md border border-border bg-raised p-4'

export function StripeAttribution({
  heading,
  body,
  testId,
}: {
  heading: string
  body: string
  testId: string
}) {
  return (
    <div data-testid={testId} className={`${PURCHASE_PANEL_CLASS} text-left`}>
      <div className="flex items-center gap-2 text-body-small font-medium text-heading">
        <span>{heading}</span>
        <Image
          src="/brand/providers/stripe-wordmark-blurple.svg"
          alt="Stripe"
          width={120}
          height={50}
          unoptimized
          className="h-4 w-auto"
        />
      </div>
      <p className="mt-2 text-caption font-light leading-body text-muted-foreground">
        {body}
      </p>
    </div>
  )
}

export function ExclamationIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-8"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 7v6" />
      <circle cx="12" cy="17" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function PendingAlertSeal({ className = '' }: { className?: string }) {
  return (
    <div className={`relative grid place-items-center ${className}`.trim()} aria-hidden="true">
      <span className="pointer-events-none absolute size-28 rounded-pill bg-status-pending/15 blur-xl" />
      <span className="relative grid size-16 shrink-0 place-items-center rounded-pill border-4 border-status-pending bg-status-pending/10 text-status-pending shadow-glow-gold transition-[opacity,scale] duration-collapse ease-enter starting:scale-90 starting:opacity-0">
        <ExclamationIcon />
      </span>
    </div>
  )
}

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
