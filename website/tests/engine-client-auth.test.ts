import { readFileSync } from 'node:fs'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  fetchEngineQuote,
  WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV,
  WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV,
  WEBSITE_ENGINE_INTERNAL_TOKEN_ENV,
  WEBSITE_ENGINE_URL_ENV,
} from '../src/lib/engineClient'

const originalEngineUrl = process.env[WEBSITE_ENGINE_URL_ENV]
const originalEngineToken = process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV]
const originalAccessId = process.env[WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV]
const originalAccessSecret = process.env[WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV]

afterEach(() => {
  vi.unstubAllGlobals()
  if (originalEngineUrl === undefined) delete process.env[WEBSITE_ENGINE_URL_ENV]
  else process.env[WEBSITE_ENGINE_URL_ENV] = originalEngineUrl
  if (originalEngineToken === undefined) delete process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV]
  else process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV] = originalEngineToken
  if (originalAccessId === undefined) delete process.env[WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV]
  else process.env[WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV] = originalAccessId
  if (originalAccessSecret === undefined) delete process.env[WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV]
  else process.env[WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV] = originalAccessSecret
})

describe('website to engine internal auth', () => {
  it('sends the server-only bearer token with each purchase request', async () => {
    process.env[WEBSITE_ENGINE_URL_ENV] = 'https://engine.example'
    process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV] = 'server-token'
    process.env[WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV] = 'access-client-id'
    process.env[WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV] = 'access-client-secret'

    let headers: Headers | null = null
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      headers = new Headers(init?.headers)
      return new Response(JSON.stringify({ ok: true, value: { dslId: 'dsl-1' } }), { status: 200 })
    }))

    await fetchEngineQuote({ dslId: 'dsl-1' })
    const observed = headers as Headers | null
    expect(observed?.get('authorization')).toBe('Bearer server-token')
    expect(observed?.get('cf-access-client-id')).toBe('access-client-id')
    expect(observed?.get('cf-access-client-secret')).toBe('access-client-secret')
  })

  it('fails before fetch when the Access client id is missing', async () => {
    process.env[WEBSITE_ENGINE_URL_ENV] = 'https://engine.example'
    process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV] = 'server-token'
    process.env[WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV] = 'access-client-secret'
    delete process.env[WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV]
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchEngineQuote({ dslId: 'dsl-1' })).rejects.toThrow(
      WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fails before fetch when the Access client secret is missing', async () => {
    process.env[WEBSITE_ENGINE_URL_ENV] = 'https://engine.example'
    process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV] = 'server-token'
    process.env[WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV] = 'access-client-id'
    delete process.env[WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV]
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchEngineQuote({ dslId: 'dsl-1' })).rejects.toThrow(
      WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fails before fetch when the internal token is missing', async () => {
    process.env[WEBSITE_ENGINE_URL_ENV] = 'https://engine.example'
    process.env[WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV] = 'access-client-id'
    process.env[WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV] = 'access-client-secret'
    delete process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV]
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchEngineQuote({ dslId: 'dsl-1' })).rejects.toThrow(
      WEBSITE_ENGINE_INTERNAL_TOKEN_ENV,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('Cloudflare Access values stay server-only', () => {
  it('uses non-public environment names and no NEXT_PUBLIC_ prefix', () => {
    const source = readFileSync(new URL('../src/lib/engineClient.ts', import.meta.url), 'utf8')
    expect(source).toContain(WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV)
    expect(source).toContain(WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV)
    expect(source).not.toMatch(/NEXT_PUBLIC_/)
    expect(WEBSITE_ENGINE_ACCESS_CLIENT_ID_ENV).not.toMatch(/^NEXT_PUBLIC_/)
    expect(WEBSITE_ENGINE_ACCESS_CLIENT_SECRET_ENV).not.toMatch(/^NEXT_PUBLIC_/)
  })
})
