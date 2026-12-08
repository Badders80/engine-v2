import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  prewarmPurchaseQuote,
  resetPurchaseQuotePrewarmForTests,
  takePrewarmedPurchaseQuote,
} from '../src/lib/purchaseQuote'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

const quote = {
  dslId: 'dsl-1',
  horseLegalName: 'Mulan The Brave (NZ)',
  paymentModel: 'subscription_float',
  stake: 1,
  effectiveMinStake: 0.1,
  maxStake: 5,
  step: 0.1,
  initialPaymentNzd: 33,
  monthlyPaymentNzd: 7,
  termStart: '2026-12-01',
  endDate: '2027-06-30',
  termMonths: 7,
  investorSplit: 75,
  refundSentence: 'refund sentence',
}

afterEach(() => {
  resetPurchaseQuotePrewarmForTests()
  vi.unstubAllGlobals()
})

describe('purchase latency remediation', () => {
  it('deduplicates and consumes the initial quote prewarm', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ ok: true, quote }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const first = prewarmPurchaseQuote('dsl-1')
    const second = prewarmPurchaseQuote('dsl-1')
    expect(second).toBe(first)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    expect(await first).toEqual(quote)
    expect(await takePrewarmedPurchaseQuote('dsl-1')).toEqual(quote)
    expect(takePrewarmedPurchaseQuote('dsl-1')).toBeNull()
  })

  it('prewarms near the CTA and lets the journey consume it', () => {
    const trigger = read('src/components/purchase/PurchaseModalTrigger.tsx')
    const journey = read('src/components/purchase/PurchaseJourney.tsx')
    expect(trigger).toContain('prewarmPurchaseQuote(listingId)')
    expect(trigger).toContain('onPointerEnter={prewarmQuote}')
    expect(trigger).toContain('onPointerDown={prewarmQuote}')
    expect(trigger).toContain('onFocus={prewarmQuote}')
    expect(journey).toContain('takePrewarmedPurchaseQuote(preview.dslId)')
  })

  it('co-locates Vercel functions with the engine and keeps one engine warm', () => {
    const vercel = JSON.parse(readFileSync(join(APP_ROOT, '..', 'vercel.json'), 'utf8')) as {
      regions?: string[]
    }
    const fly = readFileSync(join(APP_ROOT, '..', 'fly.toml'), 'utf8')
    expect(vercel.regions).toEqual(['syd1'])
    expect(fly).toContain('primary_region = "syd"')
    expect(fly).toContain('min_machines_running = 1')
  })
})
