'use client'

import { useActionState } from 'react'

import {
  signInWithEmailAction,
  signUpWithEmailAction,
} from './actions'
import type { AuthFormState } from '../../lib/auth'

const INITIAL_STATE: AuthFormState = { status: 'idle' }

const FIELD_CLASS =
  'mt-2 min-h-11 w-full rounded border border-border bg-raised px-4 py-3 text-body text-heading placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge'

const LABEL_CLASS = 'label-spec block text-muted-foreground'

const BUTTON_CLASS =
  'label-action min-h-11 w-full rounded-pill bg-gold px-6 py-3 text-on-gold transition duration-hover hover:bg-gold-hover disabled:cursor-not-allowed disabled:opacity-45'

function AuthNotice({ state }: { state: AuthFormState }) {
  if (state.status === 'idle') return null

  const isError = state.status === 'error'
  return (
    <div
      role="alert"
      className={`rounded-sm border px-4 py-3 ${isError ? 'border-destructive/40 bg-destructive/10' : 'border-gold/40 bg-raised'}`}
    >
      <p className={`text-body-small font-medium ${isError ? 'text-destructive' : 'text-heading'}`}>
        {state.status === 'error'
          ? state.message
          : 'Check your email to confirm your address before signing in.'}
      </p>
    </div>
  )
}

export default function LoginForm({
  returnPath,
  mode,
}: {
  returnPath: string
  mode: 'signin' | 'signup'
}) {
  const isSignup = mode === 'signup'
  const [state, formAction, isPending] = useActionState(
    isSignup ? signUpWithEmailAction : signInWithEmailAction,
    INITIAL_STATE,
  )

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <input type="hidden" name="next" value={returnPath} />

      <AuthNotice state={state} />

      {isSignup ? (
        <div>
          <label htmlFor="fullName" className={LABEL_CLASS}>
            Full legal name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            placeholder="As shown on your driver licence or passport"
            className={FIELD_CLASS}
          />
        </div>
      ) : null}

      <div>
        <label htmlFor="email" className={LABEL_CLASS}>
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={FIELD_CLASS}
        />
      </div>

      <div>
        <label htmlFor="password" className={LABEL_CLASS}>
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete={isSignup ? 'new-password' : 'current-password'}
          className={FIELD_CLASS}
        />
      </div>

      <button type="submit" disabled={isPending} className={BUTTON_CLASS}>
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
