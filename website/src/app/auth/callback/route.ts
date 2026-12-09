import { redirect } from 'next/navigation'

import { sanitizeReturnPath } from '../../../lib/auth'
import { authOverlayPath } from '../../../lib/authOverlay'
import { createSupabaseServerClient } from '../../../utils/supabase/server'

/**
 * OAuth and recovery callback. Exchange the one-time code for the SSR session and
 * return to the originating internal path. Legal-name confirmation belongs to the
 * purchase journey's step 2, not account entry.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const next = sanitizeReturnPath(searchParams.get('next'))
  const code = searchParams.get('code')
  const oauthError = searchParams.get('error') ?? searchParams.get('error_code')
  const failureNotice = oauthError === 'access_denied' ? 'google-cancelled' : 'google-unavailable'
  const failurePath = authOverlayPath(next, 'signin', failureNotice)
  const supabase = await createSupabaseServerClient()

  if (!code) redirect(failurePath)

  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) redirect(failurePath)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(failurePath)

  redirect(next)
}
