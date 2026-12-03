/**
 * App-mediated Google OAuth ("consent says evolutionstables.nz, not *.supabase.co").
 *
 * Flow: /api/auth/google (authorize) -> Google consent on our domain's client
 * -> registered redirect URI -> /api/auth/google/callback (token exchange +
 * supabase.auth.signInWithIdToken). Supabase GoTrue remains the identity
 * store; Google never talks to GoTrue directly.
 */

import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'

export const GOOGLE_CSRF_COOKIE = 'evo_g_csrf'
export const GOOGLE_NONCE_COOKIE = 'evo_g_nonce'

export interface GoogleOAuthConfig {
  clientId: string
  clientSecret: string
  redirectUriOverride: string
}

export function getGoogleOAuthConfig(): GoogleOAuthConfig | null {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET
  if (!clientId || !clientSecret) return null
  return {
    clientId,
    clientSecret,
    redirectUriOverride: process.env.GOOGLE_OAUTH_REDIRECT_URI ?? '',
  }
}

export function resolveRedirectUri(config: GoogleOAuthConfig, origin: string): string {
  return config.redirectUriOverride || `${origin}/api/auth/google/callback`
}

export function newNoncePair(): { raw: string; hashed: string } {
  const raw = randomUUID()
  return { raw, hashed: createHash('sha256').update(raw).digest('hex') }
}

export function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'utf8')
  const bb = Buffer.from(b, 'utf8')
  if (ba.length !== bb.length) return false
  return timingSafeEqual(ba, bb)
}

export const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
export const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'

export function buildOAuthState(csrfHash: string, nextPath: string): string {
  return `${csrfHash}.${nextPath}`
}

export function parseOAuthState(state: string): { csrfHash: string; next: string | null } {
  const dot = state.indexOf('.')
  if (dot === -1) return { csrfHash: state, next: null }
  return { csrfHash: state.slice(0, dot), next: state.slice(dot + 1) }
}
