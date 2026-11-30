import { redirect } from 'next/navigation'

import { sanitizeReturnPath } from '../../../lib/auth'
import { readAccountProfile } from '../../../lib/mystable'
import { createSupabaseServerClient } from '../../../utils/supabase/server'

/**
 * Google OAuth callback for the purchase-journey auth boundary (Slice A).
 *
 * Exchanges the OAuth code for the `@supabase/ssr` cookie session, then
 * enforces the legal-name gate before the journey: an account without an
 * explicit confirmation marker is stopped at the confirmation surface, and it
 * never reaches Verify and Sign.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const next = sanitizeReturnPath(searchParams.get('next'))
  const code = searchParams.get('code')

  const supabase = await createSupabaseServerClient()

  if (!code) {
    redirect(`/login?next=${encodeURIComponent(next)}&notice=google-unavailable`)
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    redirect(`/login?next=${encodeURIComponent(next)}&notice=google-unavailable`)
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(next)}&notice=google-unavailable`)
  }

  const account = await readAccountProfile({ client: supabase })
  if (!account) {
    redirect(`/login?next=${encodeURIComponent(next)}&notice=google-unavailable`)
  }
  if (!account.legalNameConfirmedAt) {
    redirect(`/login/confirm-name?next=${encodeURIComponent(next)}`)
  }

  redirect(next)
}
