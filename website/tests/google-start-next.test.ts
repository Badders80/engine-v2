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
    expect(location).toContain('/login?')
    expect(location).toContain('error=google_not_configured')
    expect(location).toContain('notice=google-unavailable')
    expect(new URL(location).searchParams.get('next')).toBe(flow)
  })

  it('does not invent a destination for a bare request', async () => {
    const response = await GET(
      new Request('https://www.evolutionstables.nz/api/auth/google'),
    )
    const location = response.headers.get('location') ?? ''
    expect(location).not.toContain('next=')
  })

  it('does not forward an off-site destination raw', async () => {
    const response = await GET(
      new Request(
        `https://www.evolutionstables.nz/api/auth/google?next=${encodeURIComponent('//evil.example')}`,
      ),
    )
    const next = new URL(response.headers.get('location') ?? '').searchParams.get('next')
    expect(next).not.toBe('//evil.example')
    expect(next).toBe('/mystable')
  })
})
