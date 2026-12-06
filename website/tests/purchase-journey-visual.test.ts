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
    // The desktop modal keeps the horse route; only the mobile route is an
    // `/invest` path, so the modal URL is never overwritten with `/invest`.
    expect(journey).toContain("params.set('buy', '1')")
    expect(journey).toContain('${window.location.pathname}?${params.toString()}')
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
      'Step1Terms',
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

  it('renders Steps 1-5 in one single 512px column', () => {
    expect(journey).not.toContain('lg:grid-cols-[minmax(0,1fr)_340px]')
    expect(journey).not.toContain('lg:hidden')
    expect(journey).not.toContain('fixed inset-x-0 bottom-0')
    expect(journey).toContain('max-w-[512px]')
    expect(journey).toContain('sticky bottom-0')
    expect(journey).toContain('duration-step')
  })

  it('keeps the progress track compact with every stage label accessible', () => {
    expect(journey).toContain('PURCHASE_STAGE_LABELS')
    expect(journey).toContain('sr-only')
    expect(journey).not.toContain('flex-wrap items-center gap-x-6 gap-y-3')
    for (const label of [
      "'Invest'",
      "'Verify & sign'",
      "'Identity check'",
      "'Stripe settlement'",
      "'Ownership active'",
    ]) {
      expect(journey).toContain(label)
    }
  })

  it('extracts the pure Step 1 terms view', () => {
    const step1 = read('src/components/purchase/Step1Terms.tsx')
    expect(journey).toContain("import { Step1Terms } from './Step1Terms'")
    expect(journey).not.toContain('function TermsStep')
    expect(step1).toContain('export function Step1Terms')
    expect(step1).toContain('aria-labelledby="investment-terms-heading"')
    expect(step1).toContain('Decrease stake')
    expect(step1).toContain('Increase stake')
    for (const row of [
      'Initial payment',
      'Monthly thereafter',
      'Lease period',
      'Distribution share',
    ]) {
      expect(step1).toContain(row)
    }
    expect(step1).toContain('Syndicate governance')
    expect(step1).toContain('Evolution Stables is an NZTR-authorised syndicator.')
  })

  it('syncs the selected stake and step into the URL on both entry paths', () => {
    expect(journey).toContain("params.set('stake'")
    expect(journey).toContain("params.set('view'")
    expect(journey).toContain("params.set('buy'")
    expect(journey).toContain('window.history.replaceState')
    expect(journey).toContain('presentation === \'modal\'')
  })

  it('keeps the summary inline and only outside Step 1', () => {
    expect(journey).toContain("stage !== 'terms'")
    expect(journey).not.toContain('<aside')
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
