import type { CookieOptions } from '@supabase/ssr'

/**
 * Supabase's SSR defaults are browser-oriented (`httpOnly: false`, no Secure
 * flag). This application only reads sessions server-side, so every auth
 * cookie is hardened here while preserving library-provided expiry/domain data.
 */
export function authCookieOptions(url: string, options: CookieOptions = {}): CookieOptions {
  return {
    ...options,
    path: options.path ?? '/',
    sameSite: options.sameSite ?? 'lax',
    httpOnly: true,
    secure: new URL(url).protocol === 'https:' || options.secure === true,
  }
}
