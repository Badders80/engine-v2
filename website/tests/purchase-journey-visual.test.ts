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
  it('uses a dedicated route and a consistent five-step shell', () => {
    expect(page).toContain("export const dynamic = 'force-dynamic'")
    expect(page).toContain('<PurchaseJourney')
    expect(journey).not.toContain('BuyFlowModal')
    expect(journey).not.toContain('role="dialog"')
    expect(journey).toContain('max-w-3xl')
    expect(journey).toContain('STEP 1 OF 5 · INVESTMENT TERMS')
    expect(journey).toContain("PURCHASE_STAGE_LABELS = ['Invest', 'Verify & sign', 'Identity check', 'Stripe settlement', 'Ownership active']")
    expect(journey).toContain('Back to horse page')
  })

  it('shows the persistent summary outside the terms step', () => {
    expect(journey).toContain('lg:sticky lg:top-28')
    expect(journey).toContain('fixed inset-x-0 bottom-0')
    expect(journey).toContain('PurchaseSummary')
    expect(journey).toContain('{!isTerms ? (')
  })

  it('carries the complete Step 1 decision into the visual shell', () => {
    for (const label of [
      'Price',
      'Your stake',
      'Initial Payment',
      'Monthly thereafter',
      'Lease Term',
      'Distribution',
      'Includes 3-month deposit reserve &amp; 2 initial billing cycles',
      'Billed monthly on the 1st',
      '22 months with option to extend*',
      'Proportionate to investment &amp; based on NZTR results',
      'Syndicate Governance',
      'INVESTMENT TERMS & CONDITIONS',
    ]) {
      expect(journey).toContain(label)
    }
    expect(journey).toContain('inputMode="decimal"')
    expect(journey).toContain('Decrease stake')
    expect(journey).toContain('Increase stake')
    expect(preview).toContain('maximumStake: PREVIEW_MAX_STAKE')
    expect(preview).toContain('PREVIEW_MIN_STAKE = 0.1')
    expect(preview).toContain('PREVIEW_MAX_STAKE = 4.5')
  })

  it('covers legal, identity, payment and return states', () => {
    for (const state of [
      "value=\"kyc-pending\"",
      "value=\"kyc-failed\"",
      "value=\"payment-declined\"",
      "value=\"payment-cancelled\"",
      "value=\"confirming\"",
      "value=\"complete\"",
      "value=\"exception\"",
    ]) {
      expect(journey).toContain(state)
    }
    expect(journey).toContain('Product Disclosure Statement')
    expect(journey).toContain('Syndicate Agreement')
    expect(journey).toContain('NZTR_DECLARATIONS')
    expect(journey).toContain('Secure Checkout by Stripe')
  })

  it('provides the Stripe payment landing and three recovery paths', () => {
    for (const label of [
      'Complete Settlement',
      'Next we&apos;ll take you to Stripe to pay',
      'Commitment card',
      'Initial payment',
      'Monthly thereafter',
      'Term ends',
      'Secure Checkout by Stripe',
      '256-bit encrypted checkout',
      'No financial credentials are stored on Evolution servers',
      'Payment Failed',
      'Payment Cancelled',
      'Nothing has been charged',
      'Contact Evolution Stables',
      'Back to marketplace',
      'Try again',
      'with Stripe',
    ]) {
      expect(journey).toContain(label)
    }
    expect(journey).toContain('disabled: !returningConfirmed')
  })

  it('uses sequential name-bound document signing and gated declarations', () => {
    for (const label of [
      'Product Disclosure Statement',
      'Syndicate Agreement',
      'Accept & Complete',
      'Select all',
      'Statutory declarations',
      'Next (KYC)',
      'Evolution Stables is an NZTR-Authorised Syndicator',
    ]) {
      expect(journey).toContain(label)
    }
    expect(journey).toContain('locked={!pdsAccepted}')
    expect(journey).toContain("setOpenDoc('sa')")
    expect(journey).toContain('setPdsAccepted(true)')
    expect(journey).toContain('disabled={!saRead || declarationsAccepted.length !== NZTR_DECLARATIONS.length}')
    expect(journey).not.toContain('Type your full legal name to sign')
  })

  it('advances the document CTA into the Step 3 identity shell', () => {
    expect(journey).toContain('STEP 3 OF 5 · IDENTITY CHECK')
    expect(journey).toContain("onClick: () => setView('kyc')")
    expect(journey).toContain('<StageProgress stage={stage} />')
  })

  it('provides the dedicated KYC landing, QR, returning and failed states', () => {
    for (const label of [
      'Investor Identity Gate',
      'Verified by Stripe Identity',
      'nothing is charged',
      'QR code',
      'face scan',
      'returns to this desktop',
      'You&apos;ve already completed your identity check',
      'Confirm this is',
      'There was an issue with your verification',
      'Someone from Evolution will be in touch',
      'Contact compliance',
      'Back to marketplace',
      'Verify with Stripe Identity ↗',
      'Retry verification ↗',
    ]) {
      expect(journey).toContain(label)
    }
    expect(journey).toContain('disabled: !returningConfirmed')
    expect(journey).toContain("value=\"kyc\"")
    expect(journey).toContain("value=\"kyc-verified\"")
  })

  it('provides celebration, ownership record, two exits and pending state', () => {
    for (const label of [
      'Welcome to Ownership.',
      'You are now a registered owner in',
      'digital syndication lease is active',
      'Contract Ref',
      'Syndicate ID',
      'Identity Verification',
      'Payment Settlement',
      'Logged &amp; Active',
      'Return to marketplace',
      'View MyStable',
      'Settlement Pending',
      'Stripe webhooks have not yet confirmed the payment',
      'Awaiting Webhook',
      'Refresh status',
      'Contact support',
    ]) {
      expect(journey).toContain(label)
    }
    expect(journey).toContain('<StageProgress stage={stage} />')
  })

  it('preserves the design-system mechanics for this surface', () => {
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
