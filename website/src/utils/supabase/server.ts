import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

import {
  SUPABASE_ANON_KEY_ENV,
  SUPABASE_URL_ENV,
} from '../../lib/supabaseRead'
import { authCookieOptions } from './cookieOptions'

export type SupabaseServerClient = SupabaseClient

/**
 * Server-side Supabase client for the purchase-journey auth boundary
 * (Sprint 01, Slice A). Session state lives in cookies that `@supabase/ssr`
 * owns; the website never stores a bare access token in a custom cookie.
 *
 * In Server Actions and Route Handlers the cookie store is writable, so sign
 * in and sign out set or clear the session cookies here. In Server Components
 * the cookie store is read-only, so `setAll` is ignored and the middleware's
 * session refresh owns any rotation.
 */
export async function createSupabaseServerClient(): Promise<SupabaseServerClient> {
  const url = process.env[SUPABASE_URL_ENV]
  const key = process.env[SUPABASE_ANON_KEY_ENV]

  if (!url || !key) {
    throw new Error(
      `${SUPABASE_URL_ENV} and ${SUPABASE_ANON_KEY_ENV} must both be set. See website/.env.example.`,
    )
  }

  const cookieStore = await cookies()

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, authCookieOptions(url, options)),
          )
        } catch {
          // Called from a Server Component; middleware refreshes the session.
        }
      },
    },
  })
}
