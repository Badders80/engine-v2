import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  fetchEngineQuote,
  WEBSITE_ENGINE_INTERNAL_TOKEN_ENV,
  WEBSITE_ENGINE_URL_ENV,
} from '../src/lib/engineClient'

const originalEngineUrl = process.env[WEBSITE_ENGINE_URL_ENV]
const originalEngineToken = process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV]

afterEach(() => {
  vi.unstubAllGlobals()
  if (originalEngineUrl === undefined) delete process.env[WEBSITE_ENGINE_URL_ENV]
  else process.env[WEBSITE_ENGINE_URL_ENV] = originalEngineUrl
  if (originalEngineToken === undefined) delete process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV]
  else process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV] = originalEngineToken
})

describe('website to engine internal auth', () => {
  it('sends the server-only bearer token with each purchase request', async () => {
    process.env[WEBSITE_ENGINE_URL_ENV] = 'https://engine.example'
    process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV] = 'server-token'

    let authorization: string | null = null
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init?: RequestInit) => {
      authorization = new Headers(init?.headers).get('authorization')
      return new Response(JSON.stringify({ ok: true, value: { dslId: 'dsl-1' } }), { status: 200 })
    }))

    await fetchEngineQuote({ dslId: 'dsl-1' })
    expect(authorization).toBe('Bearer server-token')
  })

  it('fails before fetch when the internal token is missing', async () => {
    process.env[WEBSITE_ENGINE_URL_ENV] = 'https://engine.example'
    delete process.env[WEBSITE_ENGINE_INTERNAL_TOKEN_ENV]
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchEngineQuote({ dslId: 'dsl-1' })).rejects.toThrow(
      WEBSITE_ENGINE_INTERNAL_TOKEN_ENV,
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
