import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  headers: vi.fn(),
  readAccountProfile: vi.fn(),
  postEngineIdentity: vi.fn(),
  postEngineCheckout: vi.fn(),
}))

vi.mock('next/headers', () => ({ headers: mocks.headers }))
vi.mock('@/lib/mystable', () => ({ readAccountProfile: mocks.readAccountProfile }))
vi.mock('@/lib/engineClient', () => ({
  EngineApiError: class EngineApiError extends Error {
    constructor(message: string, readonly status: number) {
      super(message)
      this.name = 'EngineApiError'
    }
  },
  postEngineIdentity: mocks.postEngineIdentity,
  postEngineCheckout: mocks.postEngineCheckout,
}))
vi.mock('@/utils/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth: { getUser: async () => ({ data: { user: { id: 'auth-user-1' } } }) },
  }),
}))

import { POST as postCheckout } from '../src/app/api/purchase/checkout/route'
import { POST as postIdentity } from '../src/app/api/purchase/identity/route'
import {
  PurchaseOriginError,
  parsePurchaseAllowedOrigins,
  resolvePurchaseOrigin,
  resolvePurchaseReturnPath,
  WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV,
} from '../src/lib/purchaseOrigins'

const PREVIEW_ORIGIN = 'https://money-preview.example.test'
const originalBuyEnabled = process.env.WEBSITE_BUY_ENABLED
const originalAllowedOrigins = process.env[WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV]

function requestHeaders(values: Record<string, string>): Headers {
  const result = new Headers()
  for (const [key, value] of Object.entries(values)) result.set(key, value)
  return result
}

function identityRequest(body: Record<string, unknown>): Request {
  return new Request('https://money-preview.example.test/api/purchase/identity', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      slug: 'mulan-the-brave',
      acceptance: {
        pdsAccepted: true,
        saAccepted: true,
        declarationsAccepted: [
          'I confirm I am acquiring the stake for my own account.',
          'I confirm I have received and read the Product Disclosure Statement.',
          'I confirm I have received and read the Syndicate Agreement.',
          'I confirm I understand the lease term and recurring payments.',
          'I confirm I understand the risks described in the offer.',
          'I confirm the funds are not proceeds of crime.',
          'I confirm I will complete identity verification before payment.',
        ],
        typedSignature: 'Sprint 04 Owner Test',
      },
      ...body,
    }),
  })
}

function checkoutRequest(body: Record<string, unknown> = {}): Request {
  return new Request('https://money-preview.example.test/api/purchase/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      slug: 'mulan-the-brave',
      dslId: 'ff316bf4-dce2-4160-b502-c89b58adf632',
      stake: 0.5,
      cancelPath: '/marketplace/mulan-the-brave?buy=1&view=payment-cancelled&stake=0.5',
      successPath: '/marketplace/mulan-the-brave?buy=1&view=confirming&stake=0.5',
      acceptance: {
        pdsAccepted: true,
        saAccepted: true,
        declarationsAccepted: [
          'I confirm I am acquiring the stake for my own account.',
          'I confirm I have received and read the Product Disclosure Statement.',
          'I confirm I have received and read the Syndicate Agreement.',
          'I confirm I understand the lease term and recurring payments.',
          'I confirm I understand the risks described in the offer.',
          'I confirm the funds are not proceeds of crime.',
          'I confirm I will complete identity verification before payment.',
        ],
        typedSignature: 'Sprint 04 Owner Test',
      },
      ...body,
    }),
  })
}

beforeEach(() => {
  process.env.WEBSITE_BUY_ENABLED = 'true'
  process.env[WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV] = PREVIEW_ORIGIN
  mocks.headers.mockResolvedValue(
    requestHeaders({
      host: 'money-preview.example.test',
      'x-forwarded-host': 'money-preview.example.test',
      'x-forwarded-proto': 'https',
    }),
  )
  mocks.readAccountProfile.mockResolvedValue({
    id: 'account-1',
    firstName: 'Sprint',
    lastName: 'Test',
    fullName: 'Sprint 04 Owner Test',
    legalNameConfirmedAt: '2026-12-02T00:00:00.000Z',
    kycVerifiedName: 'Sprint 04 Owner Test',
    kycStatus: 'verified',
  })
  mocks.postEngineIdentity.mockResolvedValue({
    status: 'verification_required',
    verificationSessionId: 'vs_test',
    verificationUrl: 'https://verify.stripe.test/session',
  })
  mocks.postEngineCheckout.mockResolvedValue({
    checkoutSessionId: 'cs_test',
    checkoutUrl: 'https://checkout.stripe.test/session',
    quote: {},
  })
})

afterEach(() => {
  vi.clearAllMocks()
  if (originalBuyEnabled === undefined) delete process.env.WEBSITE_BUY_ENABLED
  else process.env.WEBSITE_BUY_ENABLED = originalBuyEnabled
  if (originalAllowedOrigins === undefined) delete process.env[WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV]
  else process.env[WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV] = originalAllowedOrigins
})

describe('purchase origin allowlist parser', () => {
  it('accepts only exact canonical HTTPS origins', () => {
    expect(parsePurchaseAllowedOrigins(PREVIEW_ORIGIN)).toEqual(new Set([PREVIEW_ORIGIN]))
    expect(parsePurchaseAllowedOrigins('https://a.example,https://b.example')).toEqual(
      new Set(['https://a.example', 'https://b.example']),
    )
  })

  it.each([
    '',
    'http://money-preview.example.test',
    'https://*.example.test',
    'https://money-preview.example.test/',
    'https://money-preview.example.test/path',
    'https://money-preview.example.test?query=1',
    'https://money-preview.example.test#fragment',
    'https://user:pass@money-preview.example.test',
    'https://money-preview.example.test,',
  ])('refuses non-exact or non-HTTPS allowlist entry %s', (value) => {
    expect(() => parsePurchaseAllowedOrigins(value)).toThrow(PurchaseOriginError)
  })
})

describe('purchase request origin resolution', () => {
  const allowed = new Set([PREVIEW_ORIGIN])

  it('resolves the exact allowlisted origin', () => {
    expect(
      resolvePurchaseOrigin({
        host: 'money-preview.example.test',
        forwardedHost: 'money-preview.example.test',
        forwardedProto: 'https',
        allowedOrigins: allowed,
      }),
    ).toBe(PREVIEW_ORIGIN)
  })

  it.each([
    { forwardedProto: undefined },
    { forwardedProto: 'http' },
    { forwardedHost: 'evil.example.test' },
    { forwardedHost: 'money-preview.example.test,evil.example.test' },
    { forwardedHost: 'money-preview.example.test/path' },
    { host: 'other.example.test' },
  ])('refuses missing, spoofed or conflicting request origin %#', (override) => {
    expect(() =>
      resolvePurchaseOrigin({
        host: 'money-preview.example.test',
        forwardedHost: 'money-preview.example.test',
        forwardedProto: 'https',
        allowedOrigins: allowed,
        ...override,
      }),
    ).toThrow(PurchaseOriginError)
  })

  it('refuses the production host when only the preview host is configured', () => {
    expect(() =>
      resolvePurchaseOrigin({
        host: 'www.evolutionstables.nz',
        forwardedHost: 'www.evolutionstables.nz',
        forwardedProto: 'https',
        allowedOrigins: allowed,
      }),
    ).toThrow(PurchaseOriginError)
  })
})

describe('purchase return path', () => {
  it('accepts the expected relative Mulan invest path', () => {
    expect(
      new URL(
        resolvePurchaseReturnPath('/marketplace/mulan-the-brave/invest?view=kyc&stake=0.5', 'mulan-the-brave'),
        PREVIEW_ORIGIN,
      ).toString(),
    ).toBe(`${PREVIEW_ORIGIN}/marketplace/mulan-the-brave/invest?view=kyc&stake=0.5`)
  })

  it('accepts the desktop purchase modal return', () => {
    expect(
      resolvePurchaseReturnPath(
        '/marketplace/mulan-the-brave?buy=1&view=kyc&stake=0.5',
        'mulan-the-brave',
      ),
    ).toBe('/marketplace/mulan-the-brave?buy=1&view=kyc&stake=0.5')
  })

  it.each([
    'https://evil.example/path',
    '//evil.example/path',
    '/\\evil.example/path',
    '/%2f%2fevil.example/path',
    '/marketplace/other-horse/invest',
    'marketplace/mulan-the-brave/invest',
    '/marketplace/mulan-the-brave?view=kyc',
    '/marketplace/mulan-the-brave?buy=1&view=somewhere-else',
  ])('refuses unsafe return path %s', (value) => {
    expect(() => resolvePurchaseReturnPath(value, 'mulan-the-brave')).toThrow(PurchaseOriginError)
  })
})

describe('purchase route refusals happen before the engine call', () => {
  it('refuses the old absolute returnUrl field and does not call the engine', async () => {
    const response = await postIdentity(
      identityRequest({ returnUrl: 'https://evil.example/return' }),
    )
    expect(response.status).toBe(400)
    expect(mocks.postEngineIdentity).not.toHaveBeenCalled()
  })

  it('refuses a browser-supplied external return path and does not call the engine', async () => {
    const response = await postIdentity(
      identityRequest({ returnPath: 'https://evil.example/return' }),
    )
    expect(response.status).toBe(400)
    expect(mocks.postEngineIdentity).not.toHaveBeenCalled()
  })

  it.each([
    { 'x-forwarded-host': 'evil.example.test' },
    { 'x-forwarded-host': 'money-preview.example.test,evil.example.test' },
    { host: 'other.example.test' },
    { 'x-forwarded-proto': 'http' },
  ])('refuses Identity request-origin substitution %#', async (override) => {
    mocks.headers.mockResolvedValue(
      requestHeaders({
        host: 'money-preview.example.test',
        'x-forwarded-host': 'money-preview.example.test',
        'x-forwarded-proto': 'https',
        ...override,
      }),
    )
    const response = await postIdentity(
      identityRequest({ returnPath: '/marketplace/mulan-the-brave/invest?view=kyc&stake=0.5' }),
    )
    expect(response.status).toBe(400)
    expect(mocks.postEngineIdentity).not.toHaveBeenCalled()
  })

  it('builds the desktop modal Identity returnUrl', async () => {
    const response = await postIdentity(
      identityRequest({
        returnPath: '/marketplace/mulan-the-brave?buy=1&view=kyc&stake=0.5',
      }),
    )
    expect(response.status).toBe(200)
    expect(mocks.postEngineIdentity.mock.calls[0][0].returnUrl).toBe(
      `${PREVIEW_ORIGIN}/marketplace/mulan-the-brave?buy=1&view=kyc&stake=0.5`,
    )
  })

  it('forwards sanitized horse and stake context for the founder KYC alert', async () => {
    const response = await postIdentity(
      identityRequest({
        returnPath: '/marketplace/mulan-the-brave?buy=1&view=kyc&stake=0.01',
        horseLegalName: 'Mulan The Brave\r\nBcc: attacker@example.test',
        stake: 0.01,
      }),
    )
    expect(response.status).toBe(200)
    expect(mocks.postEngineIdentity.mock.calls[0][0].horseLegalName).toBe(
      'Mulan The Brave Bcc: attacker@example.test',
    )
    expect(mocks.postEngineIdentity.mock.calls[0][0].stake).toBe(0.01)
  })

  it('builds Identity returnUrl from the exact request origin', async () => {
    const response = await postIdentity(
      identityRequest({ returnPath: '/marketplace/mulan-the-brave/invest?view=kyc&stake=0.5' }),
    )
    expect(response.status).toBe(200)
    expect(mocks.postEngineIdentity).toHaveBeenCalledTimes(1)
    expect(mocks.postEngineIdentity.mock.calls[0][0].returnUrl).toBe(
      `${PREVIEW_ORIGIN}/marketplace/mulan-the-brave/invest?view=kyc&stake=0.5`,
    )
  })

  it.each([
    { 'x-forwarded-host': 'evil.example.test' },
    { 'x-forwarded-host': 'money-preview.example.test,evil.example.test' },
    { host: 'other.example.test' },
    { 'x-forwarded-proto': 'http' },
  ])('refuses Checkout request-origin substitution %#', async (override) => {
    mocks.headers.mockResolvedValue(
      requestHeaders({
        host: 'money-preview.example.test',
        'x-forwarded-host': 'money-preview.example.test',
        'x-forwarded-proto': 'https',
        ...override,
      }),
    )
    const response = await postCheckout(checkoutRequest())
    expect(response.status).toBe(400)
    expect(mocks.postEngineCheckout).not.toHaveBeenCalled()
  })

  it('builds success and cancel URLs from the exact request origin', async () => {
    const response = await postCheckout(checkoutRequest())
    expect(response.status).toBe(200)
    expect(mocks.postEngineCheckout).toHaveBeenCalledTimes(1)
    expect(mocks.postEngineCheckout.mock.calls[0][0]).toMatchObject({
      successUrl: `${PREVIEW_ORIGIN}/marketplace/mulan-the-brave?buy=1&view=confirming&stake=0.5&session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${PREVIEW_ORIGIN}/marketplace/mulan-the-brave?buy=1&view=payment-cancelled&stake=0.5`,
    })
  })

  it('keeps the mobile success path on the full-screen route', async () => {
    const response = await postCheckout(
      checkoutRequest({
        successPath: '/marketplace/mulan-the-brave/invest?view=confirming&stake=0.5',
      }),
    )
    expect(response.status).toBe(200)
    expect(mocks.postEngineCheckout.mock.calls[0][0]).toMatchObject({
      successUrl: `${PREVIEW_ORIGIN}/marketplace/mulan-the-brave/invest?view=confirming&stake=0.5&session_id={CHECKOUT_SESSION_ID}`,
    })
  })

  it('appends the session id literally so Stripe can substitute it', async () => {
    await postCheckout(checkoutRequest())
    const successUrl = mocks.postEngineCheckout.mock.calls[0][0].successUrl as string
    expect(successUrl).toContain('session_id={CHECKOUT_SESSION_ID}')
    expect(successUrl).not.toContain('%7B')
  })

  it('keeps the mobile cancel path when the buyer is on the full-screen route', async () => {
    const response = await postCheckout(
      checkoutRequest({
        cancelPath: '/marketplace/mulan-the-brave/invest?view=payment-cancelled&stake=0.5',
      }),
    )
    expect(response.status).toBe(200)
    expect(mocks.postEngineCheckout.mock.calls[0][0]).toMatchObject({
      cancelUrl: `${PREVIEW_ORIGIN}/marketplace/mulan-the-brave/invest?view=payment-cancelled&stake=0.5`,
    })
  })

  it.each([
    { label: 'a missing cancel path', cancelPath: undefined },
    { label: 'a cancel path for another horse', cancelPath: '/marketplace/other-horse/invest?view=pay' },
    { label: 'a desktop cancel path without the modal', cancelPath: '/marketplace/mulan-the-brave?view=payment-cancelled' },
  ])('refuses $label before the engine is called', async ({ cancelPath }) => {
    // `undefined` is dropped by JSON.stringify, so the key is genuinely absent.
    const body: Record<string, unknown> = { cancelPath }
    const response = await postCheckout(checkoutRequest(body))
    expect(response.status).toBe(400)
    expect(mocks.postEngineCheckout).not.toHaveBeenCalled()
  })

  it.each([
    { label: 'a missing success path', successPath: undefined },
    { label: 'a success path for another horse', successPath: '/marketplace/other-horse/invest?view=confirming' },
    { label: 'a success path that leaves the purchase flow', successPath: '/marketplace/mulan-the-brave?buy=1&view=somewhere-else' },
    {
      label: 'a browser-supplied session id',
      successPath: '/marketplace/mulan-the-brave?buy=1&view=confirming&session_id=cs_attacker',
    },
  ])('refuses $label before the engine is called', async ({ successPath }) => {
    const body: Record<string, unknown> = { successPath }
    const response = await postCheckout(checkoutRequest(body))
    expect(response.status).toBe(400)
    expect(mocks.postEngineCheckout).not.toHaveBeenCalled()
  })
})
