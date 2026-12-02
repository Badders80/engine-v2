'use client'

import { useActionState, useState } from 'react'

import { confirmAccountNameAction } from '../../app/login/actions'
import type { AuthFormState } from '../../lib/auth'
import { kycNameMismatch } from '../../lib/nameConfirmation'

const INITIAL_STATE: AuthFormState = { status: 'idle' }

export default function NameConfirmation({
  account,
  returnPath,
  disabled = false,
}: {
  account: {
    firstName: string
    lastName: string
    fullName: string
    legalNameConfirmedAt: string | null
    kycVerifiedName: string | null
  }
  returnPath: string
  disabled?: boolean
}) {
  const [firstName, setFirstName] = useState(account.firstName)
  const [lastName, setLastName] = useState(account.lastName)
  const [state, formAction, isPending] = useActionState(confirmAccountNameAction, INITIAL_STATE)
  const mismatch = kycNameMismatch(account.fullName, account.kycVerifiedName)
  const confirmed = account.legalNameConfirmedAt !== null && !mismatch

  return (
    <section className="rounded-lg border border-border bg-surface p-6 md:p-8" aria-labelledby="confirm-name-heading">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="label-eyebrow text-gold">Step 2 · Legal name</p>
          <h2 id="confirm-name-heading" className="mt-3 text-card-heading font-medium text-heading">
            Confirm legal name
          </h2>
          <p className="mt-2 max-w-2xl text-body-small font-light leading-body text-ink">
            This first and last name appear on the Product Disclosure Statement and Syndicate Agreement.
          </p>
        </div>
        <span className={`label-spec rounded-pill border px-3 py-2 ${confirmed ? 'border-border text-heading' : 'border-gold/40 text-gold'}`}>
          {confirmed ? 'Confirmed' : 'Confirmation required'}
        </span>
      </div>

      {mismatch && account.kycVerifiedName ? (
        <div role="alert" className="mt-5 rounded-sm border border-gold/40 bg-raised px-4 py-3">
          <p className="text-body-small font-medium text-heading">
            Your identity check returned {account.kycVerifiedName}. Update the name below to match, confirm it, and sign the pack again before payment.
          </p>
        </div>
      ) : null}

      {state.status === 'error' ? (
        <div role="alert" className="mt-5 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3">
          <p className="text-body-small font-medium text-destructive">{state.message}</p>
        </div>
      ) : null}

      <form action={formAction} className="mt-6 space-y-5">
        <input type="hidden" name="next" value={returnPath} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="journey-first-name" className="label-spec block text-muted-foreground">
              First name
            </label>
            <input
              id="journey-first-name"
              name="firstName"
              type="text"
              required
              autoComplete="given-name"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              disabled={disabled}
              className="mt-2 min-h-11 w-full rounded-sm border border-border bg-raised px-4 py-3 text-body text-heading placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:opacity-45"
            />
          </div>
          <div>
            <label htmlFor="journey-last-name" className="label-spec block text-muted-foreground">
              Last name
            </label>
            <input
              id="journey-last-name"
              name="lastName"
              type="text"
              required
              autoComplete="family-name"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              disabled={disabled}
              className="mt-2 min-h-11 w-full rounded-sm border border-border bg-raised px-4 py-3 text-body text-heading placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:opacity-45"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending || !firstName.trim() || !lastName.trim()}
          className="label-action min-h-11 rounded-pill bg-heading px-6 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isPending ? 'Confirming…' : confirmed ? 'Update confirmed name' : 'Confirm name & continue'}
        </button>
      </form>
    </section>
  )
}
