import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { sanitizeReturnPath } from '../../../lib/auth'
import { createSupabaseServerClient } from '../../../utils/supabase/server'
import ResetPasswordForm from '../ResetPasswordForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Choose a new password — Evolution Stables',
  robots: { index: false },
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const params = await searchParams
  const returnPath = sanitizeReturnPath(params.next)
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?notice=reset-link-invalid')

  return (
    <main className="min-h-screen bg-canvas text-ink">
      <div className="mx-auto w-full max-w-6xl px-12 pt-32 pb-32 md:px-16 lg:px-20">
        <div className="max-w-lg rounded-lg border border-border bg-surface p-8 shadow-panel">
          <p className="label-eyebrow text-gold">Investor Account</p>
          <h1 className="mt-4 text-section-heading leading-heading text-heading">Choose a new password</h1>
          <p className="mt-4 text-body-small text-ink">
            Use at least eight characters. You will return to your previous page after saving.
          </p>
          <ResetPasswordForm returnPath={returnPath} />
        </div>
      </div>
    </main>
  )
}
