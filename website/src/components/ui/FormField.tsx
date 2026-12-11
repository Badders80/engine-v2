import React, { type InputHTMLAttributes, type ReactNode } from 'react'

import { Button } from './Button'

/**
 * Closed FormField primitive from DESIGN.md §8:
 * - `field`: bordered text input with required label or `aria-label`, never gold on focus,
 *   using the single system focus ring (`outline-2 outline-offset-4 outline-edge`).
 * - `capsule`: rounded pill capsule holding input + ghost submit button above 768px,
 *   unfolding to a stacked field + full-width ghost button below 768px.
 */

export const FORM_LABEL_CLASS = 'label-eyebrow block text-muted-foreground'

export const FORM_FIELD_CLASS =
  'mt-2 min-h-11 w-full rounded border border-border bg-raised px-4 py-3 text-body text-heading placeholder:text-muted-foreground transition-colors duration-hover hover:border-edge/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

export type FormFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  id: string
  label?: ReactNode
  error?: string | null
  variant?: 'field' | 'capsule'
  submitLabel?: ReactNode
  submitDisabled?: boolean
}

export function FormField({
  id,
  label,
  error,
  variant = 'field',
  submitLabel,
  submitDisabled = false,
  className = '',
  ...inputProps
}: FormFieldProps) {
  const errorId = error ? `${id}-error` : undefined

  if (variant === 'capsule') {
    return (
      <div>
        {label ? (
          <label htmlFor={id} className={FORM_LABEL_CLASS}>
            {label}
          </label>
        ) : null}
        <div className="mt-2 flex flex-col gap-2 md:flex-row md:items-center md:rounded-pill md:border md:border-border md:bg-raised md:p-1.5">
          <input
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={errorId}
            className={[
              'min-h-11 w-full rounded border border-border bg-raised px-4 py-2.5 text-body text-heading placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45 md:border-0 md:bg-transparent',
              className,
            ]
              .filter(Boolean)
              .join(' ')}
            {...inputProps}
          />
          {submitLabel ? (
            <Button
              type="submit"
              variant="ghost"
              disabled={submitDisabled || inputProps.disabled}
              className="w-full shrink-0 md:w-auto"
            >
              {submitLabel}
            </Button>
          ) : null}
        </div>
        {error ? (
          <p id={errorId} role="alert" className="mt-2 text-body-small text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    )
  }

  return (
    <div>
      {label ? (
        <label htmlFor={id} className={FORM_LABEL_CLASS}>
          {label}
        </label>
      ) : null}
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={errorId}
        className={[FORM_FIELD_CLASS, className].filter(Boolean).join(' ')}
        {...inputProps}
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-body-small text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
