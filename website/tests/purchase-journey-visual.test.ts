import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(resolve(APP_ROOT, path), 'utf8')
const count = (source: string, needle: string) => source.split(needle).length - 1

const journey = read('src/components/purchase/PurchaseJourney.tsx')
const page = read('src/app/marketplace/[slug]/invest/page.tsx')
const preview = read('src/lib/purchasePreview.ts')

describe('purchase journey 09A foundation contract', () => {
  it('uses the dedicated route and one five-stage single-column tree', () => {
    expect(page).toContain("export const dynamic = 'force-dynamic'")
    expect(page).toContain('<PurchaseJourney')
    expect(preview).toContain("PURCHASE_STAGES = ['terms', 'accept', 'kyc', 'pay', 'confirm']")

    const retiredToggle = ['DevViewport', 'Toggle'].join('')
    expect(journey).not.toContain(retiredToggle)
    expect(journey).not.toContain("viewport === 'desktop'")
    expect(count(journey, '<Shell className=')).toBe(1)
    expect(journey).toContain('PURCHASE_STAGE_LABELS = [')
    for (const label of [
      "'Invest'",
      "'Verify & sign'",
      "'Identity check'",
      "'Stripe settlement'",
      "'Ownership active'",
    ]) {
      expect(journey).toContain(label)
    }
    expect(journey).toContain('<StageProgress stage={stage} />')
  })

  it('enters Step 2 through view=accept without rewriting a modal horse URL', () => {
    expect(journey).toContain('function verifyReturnPath(): string')
    expect(journey).toContain('/invest?view=accept&stake=')
    expect(journey).toContain("setView('accept')")
    expect(journey).toContain("if (view !== 'accept' || previewMode || !signedIn) return")
    expect(journey).toContain(
      "if (presentation === 'page') {\n      window.history.replaceState(null, '', next)\n    }",
    )
    const retiredVerifyView = ['view', 'verify'].join('=')
    expect(journey).not.toContain(retiredVerifyView)
  })

  it('uses view=kyc for identity return and consolidates every active stage', () => {
    expect(journey).toContain('/invest?view=kyc&stake=')
    expect(journey).toContain("case 'terms':")
    expect(journey).toContain("case 'accept':")
    expect(journey).toContain("case 'kyc':")
    expect(journey).toContain("case 'pay':")
    expect(journey).toContain("case 'confirming':")
    expect(journey).toContain("stage === 'confirm'")
    for (const state of [
      'accept',
      'kyc',
      'kyc-pending',
      'kyc-verified',
      'kyc-failed',
      'pay',
      'payment-declined',
      'payment-cancelled',
      'confirming',
      'complete',
      'exception',
    ]) {
      expect(journey).toContain(`value="${state}"`)
    }
    expect(journey).not.toContain('value="pending"')
  })

  it('retains the reusable foundation surfaces for later step slices', () => {
    for (const component of [
      'TermsStep',
      'VerifyStep',
      'PayStep',
      'OutcomeStep',
      'PurchaseSummary',
      'NameConfirmation',
      'StageProgress',
    ]) {
      expect(journey).toContain(component)
    }
    expect(journey).toContain("showIdentity={stage === 'kyc'}")
    expect(journey).toContain('horseName: serverQuote.horseLegalName')
    expect(journey).toContain('slug: preview.horse.slug')
  })

  it('preserves design-system mechanics and removes theme bypasses', () => {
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
    expect(journey).not.toContain('z-[')
    expect(journey).not.toMatch(/rgba?\(/)
  })
})
