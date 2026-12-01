import { createServerClient } from '@supabase/ssr'
import { type NextRequest, NextResponse } from 'next/server'

import {
  SUPABASE_ANON_KEY_ENV,
  SUPABASE_URL_ENV,
} from '../../lib/supabaseRead'
import { authCookieOptions } from './cookieOptions'

/**
 * Refreshes the `@supabase/ssr` session cookies on every matched request so a
 * signed-in investor is never logged out by an expired access token
 * (Sprint 01, Slice A). The refresh happens by calling `getUser()` — the
 * response cookies written back here are what keeps the session alive.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  const url = process.env[SUPABASE_URL_ENV]
  const key = process.env[SUPABASE_ANON_KEY_ENV]

  if (!url || !key) {
    throw new Error(
      `${SUPABASE_URL_ENV} and ${SUPABASE_ANON_KEY_ENV} must both be set. See website/.env.example.`,
    )
  }

  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, cacheHeaders) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        supabaseResponse = NextResponse.next({
          request,
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, authCookieOptions(url, options)),
        )
        Object.entries(cacheHeaders).forEach(([key, value]) => {
          supabaseResponse.headers.set(key, value)
        })
      },
    },
  })

  await supabase.auth.getUser()

  return supabaseResponse
}
