import { createHash } from 'node:crypto'
import { afterEach, describe, expect, it } from 'vitest'

import {
  buildOAuthState,
  getGoogleOAuthConfig,
  newNoncePair,
  parseOAuthState,
  resolveRedirectUri,
  safeEqual,
} from '../src/lib/google-oauth'

afterEach(() => {
  delete process.env.GOOGLE_OAUTH_CLIENT_ID
  delete process.env.GOOGLE_OAUTH_CLIENT_SECRET
  delete process.env.GOOGLE_OAUTH_REDIRECT_URI
})

describe('Slice E — app-mediated Google OAuth helpers', () => {
  it('hashes nonce pairs and compares safely', () => {
    const a = newNoncePair()
    const b = newNoncePair()
    expect(createHash('sha256').update(a.raw).digest('hex')).toBe(a.hashed)
    expect(a.raw).not.toBe(a.hashed)
    expect(a.raw).not.toBe(b.raw)
    expect(safeEqual('abc', 'abc')).toBe(true)
    expect(safeEqual('abc', 'abd')).toBe(false)
    expect(safeEqual('abc', 'abcd')).toBe(false)
  })

  it('round-trips CSRF state and the return path', () => {
    const state = buildOAuthState('deadbeef', '/marketplace/mulan-the-brave?stake=1')
    expect(parseOAuthState(state)).toEqual({
      csrfHash: 'deadbeef',
      next: '/marketplace/mulan-the-brave?stake=1',
    })
    expect(parseOAuthState('deadbeef')).toEqual({ csrfHash: 'deadbeef', next: null })
  })

  it('fails closed without OAuth config and derives the callback origin', () => {
    expect(getGoogleOAuthConfig()).toBeNull()
    process.env.GOOGLE_OAUTH_CLIENT_ID = 'test-client-id'
    process.env.GOOGLE_OAUTH_CLIENT_SECRET = 'test-secret'
    expect(getGoogleOAuthConfig()).toEqual({
      clientId: 'test-client-id',
      clientSecret: 'test-secret',
      redirectUriOverride: '',
    })
    expect(
      resolveRedirectUri(getGoogleOAuthConfig()!, 'https://www.evolutionstables.nz'),
    ).toBe('https://www.evolutionstables.nz/api/auth/google/callback')
    process.env.GOOGLE_OAUTH_REDIRECT_URI = 'https://cutover.evolutionstables.nz/api/auth/google/callback'
    expect(
      resolveRedirectUri(getGoogleOAuthConfig()!, 'https://www.evolutionstables.nz'),
    ).toBe('https://cutover.evolutionstables.nz/api/auth/google/callback')
  })
})
