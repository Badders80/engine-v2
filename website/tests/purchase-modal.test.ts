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
    expect(modal).toContain('h-dvh')
    expect(modal).toContain('sm:max-w-5xl')
    expect(modal).not.toContain('BuyFlowModal')
  })

  it('preserves modal history and deep links', () => {
    const modal = read('src/components/purchase/PurchaseModalTrigger.tsx')
    expect(modal).toContain('window.history.pushState')
    expect(modal).toContain("addEventListener('popstate'")
    expect(modal).toContain('withPurchaseModal')
    expect(modal).toContain("initialOpen")
    expect(modal).toContain("'open-entry-gate'")
  })

  it('wires both horse-page triggers through the shared purchase modal', () => {
    const page = read('src/app/marketplace/[slug]/page.tsx')
    const conversion = read('src/components/HorseConversion.tsx')
    expect(page).toContain('PurchaseModalTrigger')
    expect(page).toContain('initialOpen')
    expect(page).toContain('buyFlow=')
    expect(conversion).toContain('buyFlow?: ReactNode')
    expect(conversion).toContain('{buyFlow}')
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
