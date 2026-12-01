import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { authCookieOptions } from '../src/utils/supabase/cookieOptions'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

describe('Supabase Auth cookie hardening', () => {
  it('marks HTTPS auth cookies Secure and HttpOnly while preserving expiry', () => {
    expect(
      authCookieOptions('https://example.supabase.co', {
        path: '/',
        sameSite: 'lax',
        maxAge: 3600,
      }),
    ).toEqual({
      path: '/',
      sameSite: 'lax',
      maxAge: 3600,
      httpOnly: true,
      secure: true,
    })
  })

  it('keeps local HTTP cookies non-Secure but HttpOnly', () => {
    expect(authCookieOptions('http://127.0.0.1:54421')).toMatchObject({
      path: '/',
      sameSite: 'lax',
      httpOnly: true,
      secure: false,
    })
  })

  it('wires hardening into both server and middleware cookie writers', () => {
    const server = read('src/utils/supabase/server.ts')
    const middleware = read('src/utils/supabase/middleware.ts')

    expect(server).toContain('authCookieOptions(url, options)')
    expect(middleware).toContain('authCookieOptions(url, options)')
    expect(middleware).toContain('Object.entries(cacheHeaders)')
  })
})
