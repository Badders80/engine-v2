import type { Metadata } from 'next'
import Link from 'next/link'

import { sanitizeReturnPath } from '../../lib/auth'
import GoogleButton from './GoogleButton'
import LoginForm from './LoginForm'

/**
 * Investor sign-in and account creation (`/login`), Sprint 01 Slice A.
 *
 * Server actions own email signup/sign-in and Google OAuth; `@supabase/ssr`
 * owns the session cookies; the return path stays a sanitized internal path so
 * an investor who clicked Buy comes back to the exact stage and stake.
 */

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sign in — Evolution Stables',
  robots: { index: false },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; mode?: string; notice?: string }>
}) {
  const params = await searchParams
  const returnPath = sanitizeReturnPath(params.next)
  const isSignup = params.mode === 'signup'
  const notice = params.notice

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto w-full max-w-6xl px-12 pt-32 pb-32 md:px-16 lg:px-20">
        <Link href={returnPath} className="label-action text-muted-foreground hover:text-heading">
          Return
        </Link>

        <div className="mt-12 max-w-lg rounded-lg border border-border bg-surface p-8 shadow-panel">
          <p className="label-eyebrow text-gold">Investor Account</p>
          <h1 className="mt-4 text-section-heading leading-heading text-heading">
            {isSignup ? 'Create your account' : 'Sign in to Evolution Stables'}
          </h1>
          <p className="mt-4 text-body-small text-ink">
            {isSignup
              ? 'Enter your first and last name. You will confirm the legal name used on your ownership documents during the purchase journey.'
              : 'Sign in with your email or Google account to continue.'}
          </p>

          {notice === 'signed-out' ? (
            <div role="status" className="mt-6 rounded-sm border border-border bg-raised px-4 py-3">
              <p className="text-body-small font-medium text-heading">
                You are signed out. Your purchase stage is kept and restored when you sign back in.
              </p>
            </div>
          ) : null}

          {notice === 'google-unavailable' ? (
            <div role="alert" className="mt-6 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3">
              <p className="text-body-small font-medium text-destructive">
                Google sign-in is not available right now. Use email sign in, or try again later.
              </p>
            </div>
          ) : null}

          {notice === 'reset-link-invalid' ? (
            <div role="alert" className="mt-6 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3">
              <p className="text-body-small font-medium text-destructive">
                That password reset link is no longer valid. Request a new one.
              </p>
            </div>
          ) : null}

          <div className="mt-8 flex gap-4 border-b border-border pb-4">
            <Link
              href={`/login?next=${encodeURIComponent(returnPath)}`}
              className={`label-action min-h-11 inline-flex items-center px-4 rounded-pill ${
                !isSignup
                  ? 'bg-raised text-heading border border-border'
                  : 'text-muted-foreground hover:text-heading'
              }`}
            >
              Sign in
            </Link>
            <Link
              href={`/login?mode=signup&next=${encodeURIComponent(returnPath)}`}
              className={`label-action min-h-11 inline-flex items-center px-4 rounded-pill ${
                isSignup
                  ? 'bg-raised text-heading border border-border'
                  : 'text-muted-foreground hover:text-heading'
              }`}
            >
              Create account
            </Link>
          </div>

          <LoginForm returnPath={returnPath} mode={isSignup ? 'signup' : 'signin'} />

          {!isSignup ? (
            <Link
              href={`/login/forgot-password?next=${encodeURIComponent(returnPath)}`}
              className="label-action mt-5 inline-flex min-h-11 items-center text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              Forgot password?
            </Link>
          ) : null}

          <div className="mt-6 border-t border-border pt-6">
            <GoogleButton returnPath={returnPath} />
          </div>
        </div>
      </div>
    </main>
  )
}
