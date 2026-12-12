import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { withPurchaseModal } from '../src/lib/purchaseModal'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

describe('Slice D — purchase modal', () => {
  it('toggles only the buy query without losing the horse route', () => {
    expect(withPurchaseModal('?offer=1', true)).toBe('?offer=1&buy=1')
    expect(withPurchaseModal('?offer=1&buy=1', false)).toBe('?offer=1')
    expect(withPurchaseModal('', false)).toBe('')
  })

  it('renders the existing journey in one accessible responsive dialog', () => {
    const modal = read('src/components/purchase/PurchaseModalTrigger.tsx')
    expect(modal).toContain('role="dialog"')
    expect(modal).toContain('aria-modal="true"')
    expect(modal).toContain('createPortal')
    expect(modal).toContain("event.key !== 'Tab'")
    expect(modal).toContain('getClientRects().length > 0')
    expect(modal).toContain("event.key === 'Escape'")
    expect(modal).toContain("setAttribute('inert'")
    expect(modal).toContain('window.requestAnimationFrame')
    expect(modal).toContain('PurchaseJourney')
    expect(modal).toContain("presentation=\"modal\"")
    expect(modal).toContain('h-[94dvh]')
    expect(modal).toContain('rounded-t-lg')
    expect(modal).toContain('sm:max-w-[512px]')
    expect(modal).not.toContain('BuyFlowModal')
  })

  it('preserves modal history and deep links', () => {
    const modal = read('src/components/purchase/PurchaseModalTrigger.tsx')
    expect(modal).toContain('window.history.pushState')
    expect(modal).toContain("addEventListener('popstate'")
    expect(modal).toContain('withPurchaseModal')
    expect(modal).toContain("initialOpen")
    expect(modal).toContain("'open-entry-gate'")
    expect(modal).toContain("mode: 'signin'")
  })

  it('wires both horse-page triggers through the shared purchase modal', () => {
    const page = read('src/app/marketplace/[slug]/page.tsx')
    const conversion = read('src/components/HorseConversion.tsx')
    const trigger = read('src/components/purchase/PurchaseModalTrigger.tsx')
    expect(page).toContain('PurchaseModalTrigger')
    expect(page).toContain('initialOpen')
    expect(page).toContain('buyFlow=')
    expect(page).toContain('lg:grid-cols-[minmax(0,1fr)_340px]')
    expect(page).toContain('label="Become an Owner"')
    expect(page).toContain('/invest?view=terms')
    expect(conversion).toContain('buyFlow?: ReactNode')
    expect(conversion).toContain('{buyFlow}')
    expect(conversion).toContain('lg:w-[340px]')
    expect(conversion).toContain('shadow-[var(--shadow-panel),var(--shadow-bevel)]')
    expect(conversion).toContain('campaignTerm')
    expect(conversion).toContain('priceBasis')
    expect(conversion).not.toContain('Listed stake')
    expect(trigger).toContain('mobileHref')
    expect(trigger).toContain('open-purchase-modal')
    expect(page).not.toContain('BuyFlowModal')
  })

  it('keeps the invest route as the fallback journey', () => {
    const investPage = read('src/app/marketplace/[slug]/invest/page.tsx')
    const journey = read('src/components/purchase/PurchaseJourney.tsx')
    expect(investPage).toContain('<PurchaseJourney')
    expect(journey).toContain("presentation?: 'page' | 'modal'")
    expect(journey).toContain('onRequestClose')
    expect(journey).toContain("presentation === 'modal'")
  })

  it('does not send a signed-in visitor to login from the offer CTA', () => {
    const page = read('src/app/marketplace/[slug]/page.tsx')
    expect(page).toContain('function buildOfferSummary(listing: Listing, signedIn: boolean)')
    expect(page).toContain('signedIn')
    expect(page).toContain('/invest?view=terms')
    expect(page).toContain('buildOfferSummary(listing, signedIn)')
    expect(page).toContain('buildOfferSummary(primary, signedIn)')
  })
})

describe('Slice 09B \u2014 Step 0 entry contract', () => {
  const conversion = read('src/components/HorseConversion.tsx')
  const modal = read('src/components/purchase/PurchaseModalTrigger.tsx')
  const page = read('src/app/marketplace/[slug]/page.tsx')
  const invest = read('src/app/marketplace/[slug]/invest/page.tsx')
  const preview = read('src/lib/purchasePreview.ts')

  it('uses the white solid primary CTA and the listing-aligned label', () => {
    for (const source of [conversion, page]) {
      expect(source).toContain('bg-heading')
      expect(source).toContain('text-on-light')
      expect(source).not.toContain('bg-gold')
      expect(source).not.toContain('text-on-gold')
    }
    expect(conversion).toContain('offer.ctaLabel')
  })

  it('reads view, stake and session_id from the URL on both entry paths', () => {
    expect(page).toContain('session_id?: string')
    expect(invest).toContain('session_id?: string')
    expect(modal).toContain('viewFromSearch')
    expect(modal).not.toContain('initialView="terms"')
    expect(modal).toContain('initialSessionId=')
  })

  it('gates unsigned buyers through the inline entry gate on both viewports', () => {
    expect(modal).toContain('if (!signedIn)')
    expect(modal).toContain("'open-entry-gate'")
    expect(page).toMatch(
      /mobileHref=\{`\/marketplace\/\$\{listing\.horse\.slug\}\/invest\?view=terms`\}/,
    )
  })

  it('drops the artificial beat hold and uses the modal motion tokens', () => {
    expect(modal).not.toContain('holdBeat')
    expect(modal).not.toContain('MIN_BEAT_MS')
    expect(modal).toContain('duration-modal-enter')
    expect(modal).toContain('duration-modal-exit')
    expect(modal).toMatch(
      /addEventListener\('open-purchase-modal', handleOpen\)[\s\S]*?\}, \[[\w,\s]+\]\)/,
    )
  })

  it('formats Step 0 percentages through the shared purchase formatters', () => {
    expect(page).toContain("priceBasis: priced ? `per ${formatPercent(1)}`")
    expect(page).toContain('formatWholePercent(requireInvestorSplit')
    expect(page).toContain('formatStake(listing.minStake)')
    expect(page).not.toContain("'per 1.0%'")
    expect(page).not.toContain('`$${String(listing.retailMonthlyPerPercent)}`')
  })

  it('seeds both live entry paths from the live listing', () => {
    expect(preview).toContain('purchasePreviewForListing')
    expect(preview).toContain('BUY_FLOW_REFUND_SENTENCE')
    expect(page).toContain('purchasePreviewForListing')
    expect(invest).toContain('purchasePreviewForListing')
    expect(page).not.toContain('...MULAN_PURCHASE_PREVIEW')
    expect(page).toContain('preview: purchasePreviewForListing(listing)')

    // The fixture slug gate belongs to `?preview=1` only; the live branch is
    // seeded from the published listing.
    const previewBranch = invest.indexOf('if (previewMode) {')
    const fixtureGate = invest.indexOf('slug !== MULAN_PURCHASE_PREVIEW.horse.slug')
    const liveSeed = invest.indexOf('preview = purchasePreviewForListing(primary)')
    expect(previewBranch).toBeGreaterThan(-1)
    expect(fixtureGate).toBeGreaterThan(previewBranch)
    expect(liveSeed).toBeGreaterThan(fixtureGate)
  })
})
