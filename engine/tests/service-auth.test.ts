import { describe, expect, it } from 'vitest'

import { routeAccess } from '../src/lib/routePolicy'
import { verifyInternalBearer } from '../src/lib/serviceAuth'

describe('engine route access policy', () => {
  it('keeps health public and the webhook signature-guarded', () => {
    expect(routeAccess('/api/health')).toBe('public')
    expect(routeAccess('/api/stripe/webhook')).toBe('signature')
    expect(routeAccess('/api/purchase/expire')).toBe('route-guarded')
  })

  it('requires the internal bearer on purchase routes', () => {
    for (const path of [
      '/api/purchase/quote',
      '/api/purchase/documents',
      '/api/purchase/identity',
      '/api/purchase/checkout',
    ]) {
      expect(routeAccess(path)).toBe('service')
    }
  })

  it('keeps operator pages and operator APIs behind Basic Auth', () => {
    expect(routeAccess('/')).toBe('operator')
    expect(routeAccess('/sales')).toBe('operator')
    expect(routeAccess('/api/dsl/example/legal-preview')).toBe('operator')
  })
})

describe('engine internal bearer', () => {
  it('accepts the exact configured token', async () => {
    await expect(verifyInternalBearer('Bearer correct-token', 'correct-token')).resolves.toBe(true)
  })

  it('refuses a wrong, missing or malformed token', async () => {
    await expect(verifyInternalBearer('Bearer wrong-token', 'correct-token')).resolves.toBe(false)
    await expect(verifyInternalBearer('Basic correct-token', 'correct-token')).resolves.toBe(false)
    await expect(verifyInternalBearer(null, 'correct-token')).resolves.toBe(false)
  })

  it('fails closed when the token is not configured', async () => {
    await expect(verifyInternalBearer('Bearer correct-token', '')).resolves.toBe(false)
  })
})
