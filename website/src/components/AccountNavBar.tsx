import { readAccountProfile } from '../lib/mystable'
import { resolveAccountFirstName } from '../lib/accountDisplayName'
import { SUPABASE_ANON_KEY_ENV, SUPABASE_URL_ENV } from '../lib/supabaseRead'
import { createSupabaseServerClient } from '../utils/supabase/server'
import { NavBar } from './NavBar'

/**
 * Resolves account state once on the server so navigation never flashes an
 * anonymous CTA over a signed-in session.
 */
export async function AccountNavBar() {
  const url = process.env[SUPABASE_URL_ENV]
  const key = process.env[SUPABASE_ANON_KEY_ENV]
  if (!url || !key) return <NavBar signedIn={false} firstName={null} />

  try {
    const supabase = await createSupabaseServerClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    if (error || !user) return <NavBar signedIn={false} firstName={null} />

    let firstName: string | null = null
    try {
      const account = await readAccountProfile({ client: supabase })
      firstName = resolveAccountFirstName(account)
    } catch {
      // The session remains authoritative; a profile read failure must not turn a
      // signed-in visitor back into an anonymous one or expose an email address.
    }

    return <NavBar signedIn firstName={firstName} />
  } catch {
    // Missing or unavailable auth configuration fails to the anonymous state.
    return <NavBar signedIn={false} firstName={null} />
  }
}
