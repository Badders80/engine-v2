import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Step4Checkout, type Step4CheckoutProps } from '../src/components/purchase/Step4Checkout'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(`${APP_ROOT}${path}`, 'utf8')

const props: Step4CheckoutProps = {
  offer: {
    horseName: 'Mulan The Brave (NZ)',
    slug: 'mulan-the-brave',
    listedStake: 5,
    remainingStake: 5,
    minimumStake: 0.01,
    step: 0.01,
    investorSplit: 75,
    campaignEnd: 'Jun 2028',
    campaignEndDate: '2028-06-30',
    distributionSchedule: 'quarterly',
    syndicateSize: 5,
  },
  quote: { stake: 0.1, monthlyNzd: 7, initialNzd: 33 },
  paymentState: 'ready',
  checkoutFailed: false,
  checkoutBusy: false,
  stalled: false,
  checkoutUrl: null,
}

describe('Slice 11-4 checkout gate and Stripe trust', () => {
  it('renders one official Stripe provider block with factual copy', () => {
    const html = renderToStaticMarkup(createElement(Step4Checkout, props))
    expect((html.match(/>Powered by</g) ?? []).length).toBe(1)
    expect(html).toContain('/brand/providers/stripe-wordmark-blurple.svg')
    expect(html).toContain('alt="Stripe"')
    expect(html).toContain(
      'Card details are entered directly on Stripe’s hosted checkout and not stored by Evolution Stables.',
    )
    expect(html).toContain('Stripe saves your card to automatically bill $7/month')
    expect(html).toContain('to 1st May 2028 (your final month is already covered by the month paid in advance).')
    expect(html).toContain(
      'data-testid="stripe-payment-attribution" class="rounded-md border border-border bg-raised p-4 text-left"',
    )
    expect(html).not.toContain('Secure Checkout by Stripe')
    expect(html).not.toContain('256-bit')
    expect(html).not.toContain('partner')
    expect(html).toContain('>$33<')
    expect(html).toContain('>$7<')
    expect(html).not.toContain('NZD')
    expect(html).toContain('label-eyebrow text-heading">Your stake')
    expect(html).toContain('label-action text-spot-mint">Initial payment')
    expect(html).toContain('label-action text-spot-mint">Monthly thereafter')
    expect(html).toContain('GST incl.')
    expect(html).toMatch(/starting 1st (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}/)
    expect(html).toContain('label-eyebrow text-heading">Investor return')
    expect(html).toContain('0.10%')
    expect(html).toContain('75%')
  })

  it('uses white context rows above the two-column mint-labelled display money block', () => {
    const html = renderToStaticMarkup(createElement(Step4Checkout, props))
    expect(html).toContain('label-eyebrow text-heading">Your stake')
    expect(html).toContain('label-eyebrow text-heading">Investor return')
    expect(html).toContain('label-eyebrow text-heading">Lease expiry')
    expect(html).toContain('label-action text-spot-mint">Initial payment')
    expect(html).toContain('label-action text-spot-mint">Monthly thereafter')
    expect((html.match(/text-section-heading/g) ?? []).length).toBe(2)
  })

  it('shows the approved help path without exposing the support address', () => {
    const ready = renderToStaticMarkup(createElement(Step4Checkout, props))
    expect(ready).toContain('Having trouble paying?')
    expect(ready).toContain('Have Evolution Stables get in touch')
    expect(ready).not.toContain('>info@evolutionstables.nz<')
    expect(ready).not.toContain('support@evolutionstables.nz')

    const opening = renderToStaticMarkup(
      createElement(Step4Checkout, { ...props, checkoutBusy: true }),
    )
    expect(opening).not.toContain('Having trouble paying?')
    expect(opening).not.toContain('Payment wasn’t completed')
  })

  it('uses the locked amber recovery copy and secondary exits', () => {
    const html = renderToStaticMarkup(
      createElement(Step4Checkout, {
        ...props,
        paymentState: 'cancelled',
      }),
    )
    expect(html).toContain('Payment wasn’t completed')
    expect(html).toContain('No charge was made.')
    expect(html).toContain('request a quick call from the Evolution Stables team')
    expect(html).toContain('Have Evolution Stables get in touch')
    expect(html).not.toContain('>info@evolutionstables.nz<')
    expect(html).not.toContain('support@evolutionstables.nz')
    expect(html).toContain('Return to Marketplace')
    expect(html).toContain('href="/marketplace"')
    expect(html).not.toContain('href="/marketplace/mulan-the-brave"')
    expect(html).toContain('status-pending')
    expect(html).not.toContain('text-destructive')
    expect(html).not.toContain('stripe-payment-attribution')
    expect(html).not.toContain('Mulan The Brave (NZ)')
  })

  it('never renders a raw technical checkout error', () => {
    const html = renderToStaticMarkup(
      createElement(Step4Checkout, {
        ...props,
        checkoutFailed: true,
      }),
    )
    expect(html).toContain('Payment wasn’t completed')
    expect(html).not.toContain('purchase redirects require an HTTPS request origin')
  })

  it('keeps checkout-error, stalled and declined fixture in the same recovery surface', () => {
    const error = renderToStaticMarkup(
      createElement(Step4Checkout, { ...props, checkoutFailed: true }),
    )
    expect(error).not.toContain('the payment session could not open')

    const stalled = renderToStaticMarkup(
      createElement(Step4Checkout, {
        ...props,
        stalled: true,
        checkoutUrl: 'https://checkout.stripe.com/c/pay/test',
      }),
    )
    expect(stalled).toContain('Open Stripe Checkout')

    const declined = renderToStaticMarkup(
      createElement(Step4Checkout, { ...props, paymentState: 'declined' }),
    )
    expect(declined).toContain('Payment wasn’t completed')
  })

  it('keeps the wordmark unmodified and outside the theme palette', () => {
    const assetPath = `${APP_ROOT}public/brand/providers/stripe-wordmark.svg`
    expect(existsSync(assetPath)).toBe(true)
    expect(statSync(assetPath).size).toBeGreaterThan(0)
    const assetBytes = readFileSync(assetPath)
    const asset = assetBytes.toString('utf8')
    expect(asset).toContain('fill="white"')
    expect(asset).not.toContain('currentColor')
    expect(createHash('sha256').update(assetBytes).digest('hex')).toBe(
      'c3b7d6fce2f2beb40d808a094b02b32eaa60ff8fa2f97e8bc7a7785e7a859a2b',
    )

    const globals = read('src/app/globals.css')
    expect(globals).not.toContain('--color-stripe-')
  })

  it('puts Pay and Try again in the shared footer', () => {
    const journey = read('src/components/purchase/PurchaseJourney.tsx')
    expect(journey).toContain('step4Copy.payAction(formatMoney(quote.initialNzd))')
    expect(journey).toContain('label: step4Copy.retryAction')
    expect(journey).toContain('label: step4Copy.openingAction')
    expect(journey).toContain('void startCheckout({ force: true })')
  })
})
