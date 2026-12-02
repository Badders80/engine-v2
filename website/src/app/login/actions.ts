'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import {
  decideVerifyAccess,
  sanitizeReturnPath,
  validateEmailAddress,
  validateLegalName,
  validateLoginInput,
  validateSignupInput,
  type AuthFormState,
} from '../../lib/auth'
import { composeConfirmedName } from '../../lib/nameConfirmation'
import { readAccountProfile } from '../../lib/mystable'
import { createSupabaseServerClient } from '../../utils/supabase/server'

/**
 * Sprint 01 Slice A server actions. The server resolves the session from the
 * `@supabase/ssr` cookies on every action; no action accepts an account identifier
 * from the browser (Sprint 01 REVIEW CRITICAL-2).
 */

const INVEST_SLUG_PATTERN = /^[a-z0-9-]+$/

function stringParam(formData: FormData, name: string): string | null {
  const value = formData.get(name)
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

function investVerifyPath(slug: string, stake: number): string {
  return `/marketplace/${slug}/invest?view=verify&stake=${encodeURIComponent(String(stake))}`
}

async function requestOrigin(): Promise<string | null> {
  const headerList = await headers()
  const host = (headerList.get('x-forwarded-host') ?? headerList.get('host'))?.split(',')[0]?.trim()
  const proto = (headerList.get('x-forwarded-proto') ?? 'http').split(',')[0]?.trim()
  return host ? `${proto || 'http'}://${host}` : null
}

export async function signInWithEmailAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const next = sanitizeReturnPath(stringParam(formData, 'next'))
  const checked = validateLoginInput({
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
  })
  if (!checked.ok) {
    return { status: 'error', message: checked.reason }
  }

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email: checked.value.email,
    password: checked.value.password,
  })
  if (error || !data.session) {
    return { status: 'error', message: 'Email or password is incorrect.' }
  }

  const account = await readAccountProfile({ client: supabase })
  if (!account) {
    return {
      status: 'error',
      message: 'Your investor account is not initialised yet. Contact support.',
    }
  }

  redirect(next)
}

export async function signUpWithEmailAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const next = sanitizeReturnPath(stringParam(formData, 'next'))
  const checked = validateSignupInput({
    firstName: String(formData.get('firstName') ?? ''),
    lastName: String(formData.get('lastName') ?? ''),
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
  })
  if (!checked.ok) {
    return { status: 'error', message: checked.reason }
  }

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.signUp({
    email: checked.value.email,
    password: checked.value.password,
    options: {
      data: {
        first_name: checked.value.firstName,
        last_name: checked.value.lastName,
      },
    },
  })

  if (error) {
    if (/already registered/i.test(error.message)) {
      return {
        status: 'error',
        message: 'An account already exists for this email. Sign in instead.',
      }
    }
    return { status: 'error', message: 'We could not create your account. Try again.' }
  }

  if (!data.session) {
    return {
      status: 'confirm-email',
    }
  }

  redirect(next)
}

export async function continueWithGoogleAction(formData: FormData): Promise<void> {
  const next = sanitizeReturnPath(stringParam(formData, 'next'))
  const origin = await requestOrigin()
  if (!origin) redirect(`/login?next=${encodeURIComponent(next)}&notice=google-unavailable`)

  const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(next)}&flow=google`

  const supabase = await createSupabaseServerClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo },
  })

  if (error || !data.url) {
    redirect(`/login?next=${encodeURIComponent(next)}&notice=google-unavailable`)
  }

  redirect(data.url)
}

export async function requestPasswordResetAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = validateEmailAddress(String(formData.get('email') ?? ''))
  if (!email.ok) return { status: 'error', message: email.reason }

  const origin = await requestOrigin()
  if (!origin) return { status: 'error', message: 'We could not send the reset email. Try again.' }

  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email.value, {
    redirectTo: `${origin}/auth/recovery`,
  })

  if (error) {
    return { status: 'error', message: 'We could not send the reset email. Try again.' }
  }
  return { status: 'reset-sent' }
}

export async function updatePasswordAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const password = String(formData.get('password') ?? '')
  const confirmation = String(formData.get('confirmPassword') ?? '')
  if (password.length < 8) {
    return { status: 'error', message: 'Password must be at least 8 characters.' }
  }
  if (password !== confirmation) {
    return { status: 'error', message: 'Passwords do not match.' }
  }

  const next = sanitizeReturnPath(stringParam(formData, 'next'))
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { status: 'error', message: 'This password reset link is no longer valid.' }
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    return { status: 'error', message: 'We could not update your password. Try again.' }
  }
  redirect(next)
}


export async function confirmAccountNameAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const next = sanitizeReturnPath(stringParam(formData, 'next'))
  const composed = composeConfirmedName(
    String(formData.get('firstName') ?? ''),
    String(formData.get('lastName') ?? ''),
  )
  if (!composed.ok) return { status: 'error', message: composed.reason }

  const firstName = String(formData.get('firstName') ?? '').trim()
  const lastName = String(formData.get('lastName') ?? '').trim()
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(next)}`)
  }

  const { error } = await supabase.rpc('confirm_account_name', {
    p_first_name: firstName,
    p_last_name: lastName,
  })
  if (error) {
    return {
      status: 'error',
      message: /identity verification name differs/i.test(error.message)
        ? 'The confirmed name must match the name on your verified identity.'
        : 'We could not save your legal name. Try again.',
    }
  }

  redirect(next)
}

export async function confirmLegalNameAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const next = sanitizeReturnPath(stringParam(formData, 'next'))
  const legal = validateLegalName(String(formData.get('legalName') ?? ''))
  if (!legal.ok) {
    return { status: 'error', message: legal.reason }
  }

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(next)}`)
  }

  const { error } = await supabase.rpc('confirm_account_legal_name', {
    p_full_name: legal.value,
  })
  if (error) {
    return { status: 'error', message: 'We could not save your legal name. Try again.' }
  }

  redirect(next)
}

export async function enterVerifyAction(input: { slug: string; stake: number }): Promise<void> {
  const slug = typeof input?.slug === 'string' ? input.slug : ''
  const stake = Number(input?.stake)
  if (!INVEST_SLUG_PATTERN.test(slug) || !Number.isFinite(stake) || stake <= 0) {
    redirect('/marketplace')
  }

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  const account = user ? await readAccountProfile({ client: supabase }) : null

  const decision = decideVerifyAccess({
    signedIn: Boolean(user),
    hasConfirmedLegalName: Boolean(account?.legalNameConfirmedAt),
  })

  const investPath = investVerifyPath(slug, stake)

  if (decision.kind === 'login') {
    redirect(`/login?next=${encodeURIComponent(investPath)}`)
  }
  if (decision.kind === 'confirm-name') {
    redirect(`/login/confirm-name?next=${encodeURIComponent(investPath)}`)
  }

  redirect(investPath)
}

export async function signOutAction(formData: FormData): Promise<void> {
  const next = sanitizeReturnPath(stringParam(formData, 'next'))

  const supabase = await createSupabaseServerClient()
  await supabase.auth.signOut()

  redirect(`/login?next=${encodeURIComponent(next)}&notice=signed-out`)
}
