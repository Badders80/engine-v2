'use client'

import { useState, type ChangeEvent } from 'react'
import { useActionState } from 'react'

import {
  signInWithEmailAction,
  signUpWithEmailAction,
} from './actions'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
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
        {isError
          ? state.message
          : `Check your inbox — we sent a confirmation link to ${state.email}.`}
      </p>
    </div>
  )
}

type FormValues = {
  email: string
  password: string
}

const INITIAL_VALUES: FormValues = {
  email: '',
  password: '',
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
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [state, formAction, isPending] = useActionState(
    isSignup ? signUpWithEmailAction : signInWithEmailAction,
    INITIAL_STATE,
  )
  const emailId = `${idPrefix}-email`
  const passwordId = `${idPrefix}-password`

  function updateValue(field: keyof FormValues) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value
      setValues((current) => ({ ...current, [field]: value }))
    }
  }

  return (
    <form action={formAction} className="mt-6 space-y-5">
      <input type="hidden" name="next" value={returnPath} />

      <AuthNotice state={state} />

      <FormField
        id={emailId}
        label="Email address"
        name="email"
        type="email"
        required
        autoComplete="email"
        value={values.email}
        onChange={updateValue('email')}
      />

      <FormField
        id={passwordId}
        label="Password"
        name="password"
        type="password"
        required
        minLength={8}
        autoComplete={isSignup ? 'new-password' : 'current-password'}
        value={values.password}
        onChange={updateValue('password')}
      />

      <Button type="submit" fullWidth disabled={isPending}>
        {isSignup
          ? isPending
            ? 'Creating your account…'
            : 'Create Account & Continue'
          : isPending
            ? 'Signing in…'
            : 'Sign In & Continue'}
      </Button>
    </form>
  )
}
