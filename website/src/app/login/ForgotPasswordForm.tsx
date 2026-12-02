'use client'

import { useActionState } from 'react'

import { requestPasswordResetAction } from './actions'
import {
  AUTH_FIELD_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
} from './authFormStyles'
import type { AuthFormState } from '../../lib/auth'

const INITIAL_STATE: AuthFormState = { status: 'idle' }

export default function ForgotPasswordForm({
  idPrefix = 'forgot-password',
}: {
  idPrefix?: string
}) {
  const [state, formAction, isPending] = useActionState(requestPasswordResetAction, INITIAL_STATE)
  const emailId = `${idPrefix}-email`

  return (
    <form action={formAction} className="mt-6 space-y-5">
      {state.status === 'error' ? (
        <div role="alert" className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3">
          <p className="text-body-small font-medium text-destructive">{state.message}</p>
        </div>
      ) : null}

      {state.status === 'reset-sent' ? (
        <div role="status" className="rounded-sm border border-gold/40 bg-raised px-4 py-3">
          <p className="text-body-small font-medium text-heading">
            If that email has an account, a password reset link is on its way.
          </p>
        </div>
      ) : null}

      <div>
        <label htmlFor={emailId} className={AUTH_LABEL_CLASS}>
          Email address
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="email"
          className={AUTH_FIELD_CLASS}
        />
      </div>

      <button type="submit" disabled={isPending} className={AUTH_PRIMARY_BUTTON_CLASS}>
        {isPending ? 'Sending reset link…' : 'Send reset link'}
      </button>
    </form>
  )
}
