import React, { type ReactNode } from 'react'

import { formatMoney } from '../../lib/purchasePreview'

/**
 * Closed FigureRow & MoneyFigure primitives from DESIGN.md §8:
 * - Figures use the inherited UI face with `tabular-nums`, never `font-mono`.
 * - `$` sits inside the figure at `--text-section-heading`, heading-coloured,
 *   with no trailing `NZD`.
 * - Variants:
 *   - `default`: muted eyebrow label (`label-eyebrow text-muted-foreground`).
 *   - `heading`: white eyebrow label (`label-eyebrow text-heading`).
 *   - `action-heading`: white promoted label (`label-action text-heading`).
 *   - `return`: promoted mint action label (`label-action text-spot-mint`).
 */

export const MONEY_FIGURE_CLASS =
  'tabular-nums text-section-heading font-light leading-none tracking-tight text-heading'

export function MoneyFigure({ value }: { value: number }) {
  return <span className={MONEY_FIGURE_CLASS}>{formatMoney(value)}</span>
}

export type FigureRowVariant = 'default' | 'heading' | 'action-heading' | 'return'

export type FigureRowProps = {
  label: ReactNode
  value: ReactNode
  qualifier?: ReactNode
  description?: ReactNode
  variant?: FigureRowVariant
  bordered?: boolean
  className?: string
}

const LABEL_VARIANT_CLASS: Record<FigureRowVariant, string> = {
  default: 'label-eyebrow text-muted-foreground',
  heading: 'label-eyebrow text-heading',
  'action-heading': 'label-action text-heading',
  return: 'label-action text-spot-mint',
}

export function FigureRow({
  label,
  value,
  qualifier,
  description,
  variant = 'default',
  bordered = false,
  className = '',
}: FigureRowProps) {
  const labelClass = LABEL_VARIANT_CLASS[variant]

  return (
    <div
      className={[
        'flex items-end justify-between gap-4 py-3',
        bordered ? 'border-b border-border' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {description ? (
        <dt>
          <p className={labelClass}>{label}</p>
          <p className="mt-1 text-micro font-light leading-body text-muted-foreground">
            {description}
          </p>
        </dt>
      ) : (
        <dt className={labelClass}>{label}</dt>
      )}
      <dd className="shrink-0 text-right">
        {qualifier ? (
          <p className="flex items-baseline justify-end gap-1">
            {value}
            <span className="text-body-small font-light leading-none text-muted-foreground">
              {qualifier}
            </span>
          </p>
        ) : (
          value
        )}
      </dd>
    </div>
  )
}
