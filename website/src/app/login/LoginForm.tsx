'use client'

import { useActionState } from 'react'

import {
  signInWithEmailAction,
  signUpWithEmailAction,
} from './actions'
import {
  AUTH_FIELD_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_PRIMARY_BUTTON_CLASS,
} from './authFormStyles'
import type { AuthFormState } from '../../lib/auth'

const INITIAL_STATE: AuthFormState = { status: 'idle' }

function AuthNotice({ state }: { state: AuthFormState }) {
  if (state.status === 'idle') return null

  const isError = state.status === 'error'
  if (!isError && state.status !== 'confirm-email') return null

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`rounded-sm border px-4 py-3 ${isError ? 'border-destructive/40 bg-destructive/10' : 'border-gold/40 bg-raised'}`}
    >
      <p className={`text-body-small font-medium ${isError ? 'text-destructive' : 'text-heading'}`}>
        {isError ? state.message : 'Check your email to confirm your address before signing in.'}
      </p>
    </div>
  )
}

export default function LoginForm({
  returnPath,
  mode,
  idPrefix = 'auth',
}: {
  returnPath: string
  mode: 'signin' | 'signup'
  idPrefix?: string
}) {
  const isSignup = mode === 'signup'
  const [state, formAction, isPending] = useActionState(
    isSignup ? signUpWithEmailAction : signInWithEmailAction,
    INITIAL_STATE,
  )
  const firstNameId = `${idPrefix}-first-name`
  const lastNameId = `${idPrefix}-last-name`
  const emailId = `${idPrefix}-email`
  const passwordId = `${idPrefix}-password`

  return (
    <form action={formAction} className="mt-6 space-y-5">
      <input type="hidden" name="next" value={returnPath} />

      <AuthNotice state={state} />

      {isSignup ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={firstNameId} className={AUTH_LABEL_CLASS}>
              First name
            </label>
            <input
              id={firstNameId}
              name="firstName"
              type="text"
              required
              autoComplete="given-name"
              className={AUTH_FIELD_CLASS}
            />
          </div>
          <div>
            <label htmlFor={lastNameId} className={AUTH_LABEL_CLASS}>
              Last name
            </label>
            <input
              id={lastNameId}
              name="lastName"
              type="text"
              required
              autoComplete="family-name"
              className={AUTH_FIELD_CLASS}
            />
          </div>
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

      <div>
        <label htmlFor={passwordId} className={AUTH_LABEL_CLASS}>
          Password
        </label>
        <input
          id={passwordId}
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          className={AUTH_FIELD_CLASS}
        />
      </div>

      <button type="submit" disabled={isPending} className={AUTH_PRIMARY_BUTTON_CLASS}>
        {isSignup
          ? isPending
            ? 'Creating your account…'
            : 'Create Account & Continue'
          : isPending
            ? 'Signing in…'
            : 'Sign In & Continue'}
      </button>
    </form>
  )
}
