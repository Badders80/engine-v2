import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import {
  isPurchaseEnabled,
  purchaseDisabledBody,
  PURCHASE_DISABLED_REASON,
  PURCHASE_DISABLED_STATUS,
} from '../src/lib/purchaseAvailability'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const INVEST_PAGE = join(APP_ROOT, 'src', 'app', 'marketplace', '[slug]', 'invest', 'page.tsx')
const ROUTES = [
  'quote',
  'documents',
  'identity',
  'checkout',
].map((name) => join(APP_ROOT, 'src', 'app', 'api', 'purchase', name, 'route.ts'))

describe('purchase fail-closed boundary', () => {
  it('enables purchasing only for the exact string true', () => {
    expect(isPurchaseEnabled('true')).toBe(true)
    expect(isPurchaseEnabled('TRUE')).toBe(false)
    expect(isPurchaseEnabled('false')).toBe(false)
    expect(isPurchaseEnabled('')).toBe(false)
    expect(isPurchaseEnabled(undefined)).toBe(false)
  })

  it('returns the locked disabled response contract', () => {
    expect(PURCHASE_DISABLED_STATUS).toBe(503)
    expect(purchaseDisabledBody()).toEqual({
      ok: false,
      reason: PURCHASE_DISABLED_REASON,
    })
  })

  it('guards the invest page before auth and mounts no live journey when disabled', () => {
    const source = readFileSync(INVEST_PAGE, 'utf8')
    const guard = source.indexOf('if (!isPurchaseEnabled())')
    const auth = source.indexOf('createSupabaseServerClient()')
    const journey = source.indexOf('<PurchaseJourney')

    expect(guard).toBeGreaterThan(-1)
    expect(guard).toBeLessThan(auth)
    expect(guard).toBeLessThan(journey)
    expect(source).toContain('data-purchase-state="disabled"')
  })

  it.each(ROUTES)('guards %s before request parsing, auth or engine access', (path) => {
    const source = readFileSync(path, 'utf8')
    const guard = source.indexOf('if (!isPurchaseEnabled())')
    const body = source.indexOf('request.json()')
    const auth = source.indexOf('createSupabaseServerClient()')

    expect(guard).toBeGreaterThan(-1)
    if (body >= 0) expect(guard).toBeLessThan(body)
    if (auth >= 0) expect(guard).toBeLessThan(auth)
    expect(source).toContain('PURCHASE_DISABLED_STATUS')
    expect(source).toContain('purchaseDisabledBody()')
  })
})
