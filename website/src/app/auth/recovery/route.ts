import { redirect } from 'next/navigation'

import { createSupabaseServerClient } from '../../../utils/supabase/server'

/**
 * Recovery links use a dedicated callback so the provider does not have to
 * preserve a nested return path. A valid recovery code establishes the SSR
 * session, then the user chooses a new password.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const code = searchParams.get('code')
  const supabase = await createSupabaseServerClient()

  if (!code) redirect('/login?notice=reset-link-invalid')

  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) redirect('/login?notice=reset-link-invalid')

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?notice=reset-link-invalid')

  redirect('/login/reset-password')
}
