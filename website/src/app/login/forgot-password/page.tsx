import type { Metadata } from 'next'
import Link from 'next/link'

import { sanitizeReturnPath } from '../../../lib/auth'
import { authOverlayPath } from '../../../lib/authOverlay'
import ForgotPasswordForm from '../ForgotPasswordForm'

export const metadata: Metadata = {
  title: 'Reset password — Evolution Stables',
  robots: { index: false },
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const params = await searchParams
  const returnPath = sanitizeReturnPath(params.next)

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto w-full max-w-6xl px-12 pt-32 pb-32 md:px-16 lg:px-20">
        <Link href={authOverlayPath(returnPath, 'signin')} className="label-action text-muted-foreground hover:text-heading">
          Return to sign in
        </Link>
        <div className="mt-12 max-w-lg rounded-lg border border-border bg-surface p-8 shadow-panel">
          <p className="label-eyebrow text-gold">Investor Account</p>
          <h1 className="mt-4 text-section-heading leading-heading text-heading">Reset your password</h1>
          <p className="mt-4 text-body-small text-ink">
            Enter the email address on your account and we will send a secure reset link.
          </p>
          <ForgotPasswordForm idPrefix="page-forgot" />
        </div>
      </div>
    </main>
  )
}
