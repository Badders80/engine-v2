'use client'

import { useActionState } from 'react'

import { confirmLegalNameAction } from '../actions'
import type { AuthFormState } from '../../../lib/auth'

const INITIAL_STATE: AuthFormState = { status: 'idle' }

export default function ConfirmLegalNameForm({
  returnPath,
  currentName,
}: {
  returnPath: string
  currentName: string | null
}) {
  const [state, formAction, isPending] = useActionState(confirmLegalNameAction, INITIAL_STATE)

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <input type="hidden" name="next" value={returnPath} />

      {state.status === 'error' ? (
        <div role="alert" className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3">
          <p className="text-body-small font-medium text-destructive">{state.message}</p>
        </div>
      ) : null}

      <div>
        <label htmlFor="legalName" className="label-eyebrow block text-muted-foreground">
          Full legal name
        </label>
        <input
          id="legalName"
          name="legalName"
          type="text"
          required
          autoComplete="name"
          placeholder={currentName ? `Currently recorded as ${currentName}` : 'As shown on your driver licence or passport'}
          className="mt-2 min-h-11 w-full rounded border border-border bg-raised px-4 py-3 text-body text-heading placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
        />
        <p className="mt-3 text-micro font-light leading-body text-muted-foreground">
          The name you confirm is printed on the Product Disclosure Statement and Syndicate Agreement.
          A Google profile display name is never treated as confirmation.
        </p>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="label-action min-h-11 w-full rounded-pill bg-heading px-6 py-3 text-on-light transition-colors duration-hover hover:bg-hover disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isPending ? 'Saving…' : 'Confirm legal name & continue'}
      </button>
    </form>
  )
}
