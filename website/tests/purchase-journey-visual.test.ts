import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(resolve(APP_ROOT, path), 'utf8')

const journey = read('src/components/purchase/PurchaseJourney.tsx')
const page = read('src/app/marketplace/[slug]/invest/page.tsx')
const preview = read('src/lib/purchasePreview.ts')

describe('purchase journey visual contract', () => {
  it('uses a dedicated route rather than the incumbent purchase modal', () => {
    expect(page).toContain("export const dynamic = 'force-dynamic'")
    expect(page).toContain('<PurchaseJourney')
    expect(journey).not.toContain('BuyFlowModal')
    expect(journey).not.toContain('role="dialog"')
    expect(journey).toContain('max-w-6xl')
  })

  it('shows the three investor stages and persistent summary', () => {
    expect(preview).toContain("['terms', 'verify', 'pay'] as const")
    expect(journey).toContain("const labels = ['Invest', 'Verify & sign', 'Pay'] as const")
    expect(journey).toContain('lg:sticky lg:top-28')
    expect(journey).toContain('fixed inset-x-0 bottom-0')
    expect(journey).toContain('PurchaseSummary')
  })

  it('carries the complete investment decision into the visual shell', () => {
    for (const label of [
      'Your stake',
      'Due today',
      'Monthly',
      'Investor split',
      'Campaign end',
      'Three-month deposit reserve plus two months prepaid',
      'per 1% / month',
      'Your share of gross stakes',
    ]) {
      expect(journey).toContain(label)
    }
    expect(journey).toContain('preview.refundSentence')
  })

  it('covers legal, identity, payment and return states', () => {
    for (const state of [
      "value=\"kyc-pending\"",
      "value=\"kyc-failed\"",
      "value=\"payment-declined\"",
      "value=\"payment-cancelled\"",
      "value=\"pending\"",
      "value=\"complete\"",
      "value=\"exception\"",
    ]) {
      expect(journey).toContain(state)
    }
    expect(journey).toContain('Product Disclosure Statement')
    expect(journey).toContain('Syndicate Agreement')
    expect(journey).toContain('BUY_FLOW_SA_DECLARATIONS')
    expect(journey).toContain("Stripe&apos;s hosted checkout")
    expect(journey).toContain('The sale appears here only after the signed payment event')
  })

  it('preserves the design-system mechanics for this surface', () => {
    expect(journey).toContain('type-accent')
    expect(journey).toContain('text-gold')
    expect(journey).toContain('min-h-11')
    expect(journey).toContain('focus-visible:outline-2')
    expect(journey).toContain('focus-visible:outline-offset-4')
    expect(journey).toContain('focus-visible:outline-edge')
    expect(journey).not.toContain('font-sans')
    expect(journey).not.toContain('font-serif')
    expect(journey).not.toContain('overflow-x-auto')
    expect(journey).not.toContain('rounded-[')
    expect(journey).not.toContain('shadow-[')
  })
})
