import Link from 'next/link'
import React, { type ButtonHTMLAttributes, type ReactNode } from 'react'

/**
 * Closed button primitives from DESIGN.md §8:
 * - `solid` (SolidPill): white fill (`bg-heading text-on-light`), `.label-action` (weight 500),
 *   label-only hover lift (`scale-lift`), pointer-down press (`active:scale-press`).
 * - `ghost` (GhostPill): outline (`border-border/60 -> hover:border-heading/60`),
 *   `.label-eyebrow` (weight 300 — weight is the hierarchy), pointer-down press.
 * - `GlowPill`: chrome-only CTA (`bg-surface border-edge/70`) with bottom gold accent line sweep
 *   and inner label lift. Never used inside the purchase flow.
 */

export const BUTTON_SOLID_CLASS =
  'group label-action inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-heading px-6 py-3 text-on-light transition-[background-color,scale] duration-hover ease-enter hover:bg-hover active:scale-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

export const BUTTON_GHOST_CLASS =
  'group label-eyebrow inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-border/60 px-5 py-3 text-heading transition-[border-color,color,scale] duration-hover ease-enter hover:border-heading/60 active:scale-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

export const BUTTON_GLOW_CLASS =
  'group label-action relative inline-flex min-h-11 items-center justify-center overflow-hidden rounded-pill border border-edge/70 bg-surface px-6 py-2.5 text-heading transition-[background-color,border-color,scale] duration-hover ease-enter hover:border-edge hover:bg-raised active:scale-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

const LABEL_LIFT_CLASS =
  'inline-flex items-center justify-center gap-2 transition-transform duration-hover ease-enter group-hover:scale-lift group-disabled:scale-100'

export type ButtonVariant = 'solid' | 'ghost'

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  variant?: ButtonVariant
  href?: string | null
  fullWidth?: boolean
  children: ReactNode
}

function isExternalHref(href: string): boolean {
  return href.startsWith('mailto:') || href.startsWith('http://') || href.startsWith('https://')
}

export function Button({
  variant = 'solid',
  href,
  fullWidth = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const base = variant === 'ghost' ? BUTTON_GHOST_CLASS : BUTTON_SOLID_CLASS
  const cls = [base, fullWidth ? 'w-full' : '', className].filter(Boolean).join(' ')
  const inner =
    variant === 'solid' ? <span className={LABEL_LIFT_CLASS}>{children}</span> : children

  if (href && !disabled) {
    if (isExternalHref(href)) {
      return (
        <a href={href} className={cls}>
          {inner}
        </a>
      )
    }
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    )
  }

  return (
    <button type={type} disabled={disabled} className={cls} {...rest}>
      {inner}
    </button>
  )
}

export function GlowPill({
  href,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}: Omit<ButtonProps, 'variant' | 'fullWidth'>) {
  const cls = [BUTTON_GLOW_CLASS, className].filter(Boolean).join(' ')
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-px w-0 -translate-x-1/2 bg-gold opacity-0 transition-[width,opacity] duration-collapse ease-enter group-hover:w-3/4 group-hover:opacity-80"
      />
      <span className={`relative z-10 ${LABEL_LIFT_CLASS}`}>{children}</span>
    </>
  )

  if (href && !disabled) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    )
  }

  return (
    <button type={type} disabled={disabled} className={cls} {...rest}>
      {inner}
    </button>
  )
}
