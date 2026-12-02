'use client'

import { useActionState } from 'react'

import { updatePasswordAction } from './actions'
import {
  AUTH_FIELD_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
} from './authFormStyles'
import type { AuthFormState } from '../../lib/auth'

const INITIAL_STATE: AuthFormState = { status: 'idle' }

export default function ResetPasswordForm({ returnPath }: { returnPath: string }) {
  const [state, formAction, isPending] = useActionState(updatePasswordAction, INITIAL_STATE)

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={returnPath} />

      {state.status === 'error' ? (
        <div role="alert" className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3">
          <p className="text-body-small font-medium text-destructive">{state.message}</p>
        </div>
      ) : null}

      <div>
        <label htmlFor="new-password" className={AUTH_LABEL_CLASS}>
          New password
        </label>
        <input
          id="new-password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={AUTH_FIELD_CLASS}
        />
      </div>

      <div>
        <label htmlFor="confirm-password" className={AUTH_LABEL_CLASS}>
          Confirm new password
        </label>
        <input
          id="confirm-password"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={AUTH_FIELD_CLASS}
        />
      </div>

      <button type="submit" disabled={isPending} className={AUTH_PRIMARY_BUTTON_CLASS}>
        {isPending ? 'Updating password…' : 'Update password'}
      </button>
    </form>
  )
}
