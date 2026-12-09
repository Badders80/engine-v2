import { afterEach, describe, expect, it } from 'vitest'

import { GET } from '../src/app/api/auth/google/route'

afterEach(() => {
  delete process.env.GOOGLE_OAUTH_CLIENT_ID
  delete process.env.GOOGLE_OAUTH_CLIENT_SECRET
})

describe('Slice E — Google start route return path', () => {
  it('carries a safe next path when Google is not configured', async () => {
    const flow = '/marketplace/mulan-the-brave?open=1&stake=1'
    const response = await GET(
      new Request(
        `https://www.evolutionstables.nz/api/auth/google?next=${encodeURIComponent(flow)}`,
      ),
    )

    expect(response.status).toBe(307)
    const location = response.headers.get('location') ?? ''
    const target = new URL(location)
    expect(target.pathname).toBe('/marketplace/mulan-the-brave')
    expect(target.searchParams.get('open')).toBe('1')
    expect(target.searchParams.get('stake')).toBe('1')
    expect(target.searchParams.get('auth')).toBe('signin')
    expect(target.searchParams.get('error')).toBe('google_not_configured')
    expect(target.searchParams.get('notice')).toBe('google-unavailable')
  })

  it('does not invent a destination for a bare request', async () => {
    const response = await GET(
      new Request('https://www.evolutionstables.nz/api/auth/google'),
    )
    const location = response.headers.get('location') ?? ''
    const target = new URL(location)
    expect(target.pathname).toBe('/mystable')
    expect(target.searchParams.get('auth')).toBe('signin')
    expect(target.searchParams.get('notice')).toBe('google-unavailable')
  })

  it('does not forward an off-site destination raw', async () => {
    const response = await GET(
      new Request(
        `https://www.evolutionstables.nz/api/auth/google?next=${encodeURIComponent('//evil.example')}`,
      ),
    )
    const target = new URL(response.headers.get('location') ?? '')
    expect(target.pathname).toBe('/mystable')
    expect(target.searchParams.get('auth')).toBe('signin')
  })
})
