import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { sanitizeReturnPath } from '../../../lib/auth'
import { readAccountProfile } from '../../../lib/mystable'
import { createSupabaseServerClient } from '../../../utils/supabase/server'
import ConfirmLegalNameForm from './ConfirmLegalNameForm'

/**
 * Sprint 01 Slice A. A Google account — and any account without an explicit
 * confirmation — is stopped here before it can reach Verify and Sign. The
 * Google profile name is display information only; the investor must type and
 * confirm their own legal name.
 */

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Confirm your legal name — Evolution Stables',
  robots: { index: false },
}

export default async function ConfirmNamePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const params = await searchParams
  const returnPath = sanitizeReturnPath(params.next)

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(returnPath)}`)
  }

  const account = await readAccountProfile({ client: supabase })
  if (account?.legalNameConfirmedAt) {
    redirect(returnPath)
  }

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto w-full max-w-6xl px-12 pt-32 pb-32 md:px-16 lg:px-20">
        <Link href="/login" className="label-action text-muted-foreground hover:text-heading">
          Return
        </Link>

        <div className="mt-12 max-w-lg rounded-lg border border-border bg-surface p-8 shadow-panel">
          <p className="label-eyebrow text-gold">Investor Account</p>
          <h1 className="mt-4 text-section-heading leading-heading text-heading">
            Confirm your full legal name
          </h1>
          <p className="mt-4 text-body-small text-ink">
            Your identity check and legal documents use this name. Confirm it exactly as it appears
            on your ID before you continue.
          </p>

          <ConfirmLegalNameForm returnPath={returnPath} currentName={account?.fullName ?? null} />
        </div>
      </div>
    </main>
  )
}
