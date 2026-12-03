/**
 * Website authentication helpers. PLAN.md step 8 (`PLAN.md:24`, `:226`, `:316`).
 *
 * Signup and login use Supabase Auth (email/password or Google OAuth).
 * Email signup captures first and last name, which migration `00036` composes into
 * the account's document authority. Legal-name confirmation happens later in the
 * purchase journey. Checkout reads that one account row and never creates a second
 * profile.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { SUPABASE_ANON_KEY_ENV, SUPABASE_URL_ENV } from './supabaseRead'

export type SignupInput = {
  firstName: string
  lastName: string
  email: string
  password: string
}

export type LoginInput = {
  email: string
  password: string
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; reason: string }

function validateNamePart(value: string, label: 'first' | 'last'): ValidationResult<string> {
  const name = value.trim()
  if (name.length === 0) {
    return { ok: false, reason: `Enter your ${label} name.` }
  }
  const forbidden = /[\u0000-\u001f\u007f]|[<>]/
  if (forbidden.test(name)) {
    return { ok: false, reason: 'Your name cannot contain control or markup characters.' }
  }
  return { ok: true, value: name }
}

export function validateEmailAddress(value: string): ValidationResult<string> {
  const email = value.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, reason: 'Enter a valid email address.' }
  }
  return { ok: true, value: email }
}

/**
 * Validates a full legal name before it is accepted for an account. Names are
 * rendered into legal surfaces, so control chars and HTML-significant
 * characters never belong in a legal name, whatever the document renderer
 * does later.
 */
export function validateLegalName(value: string): ValidationResult<string> {
  const fullName = value.trim()
  if (fullName.length < 2) {
    return { ok: false, reason: 'Enter your full legal name as it appears on your ID.' }
  }
  const forbidden = /[\u0000-\u001f\u007f]|[<>]/
  if (forbidden.test(fullName)) {
    return { ok: false, reason: 'Your name cannot contain control or markup characters.' }
  }
  return { ok: true, value: fullName }
}

/**
 * The Verify and Sign guard (Sprint 01, Slice A). Pure so both the invest page
 * and the enter-verify server action make the same decision from the same
 * server-resolved session state.
 */
export type VerifyAccessDecision =
  | { kind: 'open' }
  | { kind: 'login' }
  | { kind: 'confirm-name' }

export type AuthFormState =
  | { status: 'idle' }
  | { status: 'error'; message: string }
  | { status: 'confirm-email'; email: string }
  | { status: 'reset-sent' }

export type AuthErrorLike = {
  code?: string | null
  status?: number
  message?: string
}

export type AuthErrorContext = 'signin' | 'signup' | 'oauth'

export type AuthNoticeMessage = {
  tone: 'status' | 'alert'
  message: string
}

export function authFailureMessage(
  error: AuthErrorLike | null | undefined,
  context: AuthErrorContext,
): string {
  const code = (error?.code ?? '').toLowerCase()
  const message = (error?.message ?? '').toLowerCase()
  const combined = `${code} ${message}`

  if (context === 'oauth') {
    if (/access_denied|access denied|cancelled|canceled/.test(combined)) {
      return 'Google sign-in was cancelled. Try again when you are ready.'
    }
    return 'Google sign-in is not available right now. Use email sign in, or try again later.'
  }

  if (/email_not_confirmed|email not confirmed/.test(combined)) {
    return 'Confirm your email before signing in. Check your inbox for the confirmation link.'
  }
  if (/rate.?limit|too many|over_request/.test(combined)) {
    return 'Too many attempts. Wait a few minutes and try again.'
  }
  if ((error?.status ?? 0) >= 500 || /fetch failed|network|server error|service unavailable|timed out/.test(combined)) {
    return 'The account service is temporarily unavailable. Try again shortly.'
  }
  if (/user_already_exists|email_exists|already registered/.test(combined)) {
    return 'An account already exists for this email. Sign in instead.'
  }
  if (/weak_password|weak password/.test(combined)) {
    return 'Choose a stronger password with at least 8 characters.'
  }
  if (/invalid_credentials|invalid login credentials|invalid email or password/.test(combined)) {
    return 'Email or password is incorrect.'
  }

  return context === 'signup'
    ? 'We could not create your account. Try again.'
    : 'Email or password is incorrect.'
}

export function resolveAuthNotice(notice: string | null | undefined): AuthNoticeMessage | null {
  if (notice === 'signed-out') {
    return {
      tone: 'status',
      message: 'You are signed out. Your purchase stage is kept and restored when you sign back in.',
    }
  }
  if (notice === 'google-cancelled') {
    return {
      tone: 'alert',
      message: 'Google sign-in was cancelled. Use Google or email when you are ready.',
    }
  }
  if (notice === 'google-unavailable') {
    return {
      tone: 'alert',
      message: 'Google sign-in is not available right now. Use email sign in, or try again later.',
    }
  }
  if (notice === 'reset-link-invalid') {
    return {
      tone: 'alert',
      message: 'That password reset link is no longer valid. Request a new one.',
    }
  }
  return null
}

export function decideVerifyAccess(input: {
  signedIn: boolean
  hasConfirmedLegalName: boolean
}): VerifyAccessDecision {
  if (!input.signedIn) return { kind: 'login' }
  if (!input.hasConfirmedLegalName) return { kind: 'confirm-name' }
  return { kind: 'open' }
}

/**
 * Ensures the post-login redirect path is a safe internal relative path on
 * this site (`/marketplace/[slug]` or `/mystable`), preventing open redirects.
 */
export function sanitizeReturnPath(nextParam: string | null | undefined): string {
  if (typeof nextParam !== 'string') return '/mystable'
  const trimmed = nextParam.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return '/mystable'
  }
  return trimmed
}

/**
 * Validates email-signup name parts before Supabase creates the auth user. The
 * database trigger composes `full_name`; this form never accepts or confirms a
 * legal name at signup.
 */
export function validateSignupInput(input: SignupInput): ValidationResult<SignupInput> {
  const firstName = validateNamePart(input.firstName, 'first')
  if (!firstName.ok) return firstName
  const lastName = validateNamePart(input.lastName, 'last')
  if (!lastName.ok) return lastName
  const email = validateEmailAddress(input.email)
  if (!email.ok) return email
  if (input.password.length < 8) {
    return { ok: false, reason: 'Password must be at least 8 characters.' }
  }

  return {
    ok: true,
    value: {
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      password: input.password,
    },
  }
}

export function validateLoginInput(input: LoginInput): ValidationResult<LoginInput> {
  const email = validateEmailAddress(input.email)
  if (!email.ok) return email
  if (input.password.length === 0) {
    return { ok: false, reason: 'Enter your password.' }
  }

  return { ok: true, value: { email: email.value, password: input.password } }
}

/**
 * Creates a server-side Supabase client scoped to the signed-in buyer's JWT
 * (or anon if no token is present). Row-level security in migration `00009`
 * restricts `accounts` and `sales` to `auth.uid() = id` / `auth.uid() = user_id`.
 */
export function createUserClient(accessToken?: string | null): SupabaseClient {
  const url = process.env[SUPABASE_URL_ENV]
  const anonKey = process.env[SUPABASE_ANON_KEY_ENV]

  if (!url || !anonKey) {
    throw new Error(
      `${SUPABASE_URL_ENV} and ${SUPABASE_ANON_KEY_ENV} must both be set. See website/.env.example.`,
    )
  }

  const headers: Record<string, string> = {}
  if (accessToken && accessToken.trim() !== '') {
    headers.Authorization = `Bearer ${accessToken.trim()}`
  }

  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers },
  })
}

export async function signUpWithNameParts(
  input: SignupInput,
  client: SupabaseClient = createUserClient(),
): Promise<ValidationResult<{ userId: string; email: string }>> {
  const checked = validateSignupInput(input)
  if (!checked.ok) return checked

  const { data, error } = await client.auth.signUp({
    email: checked.value.email,
    password: checked.value.password,
    options: {
      data: {
        first_name: checked.value.firstName,
        last_name: checked.value.lastName,
      },
    },
  })

  if (error || !data.user) {
    return { ok: false, reason: error?.message ?? 'Unable to create account.' }
  }

  return {
    ok: true,
    value: {
      userId: data.user.id,
      email: data.user.email ?? checked.value.email,
    },
  }
}

export async function signInWithEmail(
  input: LoginInput,
  client: SupabaseClient = createUserClient(),
): Promise<ValidationResult<{ userId: string; accessToken: string }>> {
  const checked = validateLoginInput(input)
  if (!checked.ok) return checked

  const { data, error } = await client.auth.signInWithPassword({
    email: checked.value.email,
    password: checked.value.password,
  })

  if (error || !data.user || !data.session) {
    return { ok: false, reason: error?.message ?? 'Invalid email or password.' }
  }

  return {
    ok: true,
    value: {
      userId: data.user.id,
      accessToken: data.session.access_token,
    },
  }
}
