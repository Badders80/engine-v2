import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import {
  Step5CompletionActions,
  Step5Confirm,
  type OwnershipRecord,
  type Step5ConfirmProps,
} from '../src/components/purchase/Step5Confirm'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(`${APP_ROOT}${path}`, 'utf8')

const sale: OwnershipRecord = {
  id: 'sale-1',
  contractId: 'ES-DSL-2026-900021',
  stake: 0.1,
  amount: 33,
  pdsHash: 'a'.repeat(64),
  saHash: 'b'.repeat(64),
  executedPackPdfHash: 'c'.repeat(64),
  createdAt: '2026-12-09T00:00:00Z',
  stripeSessionId: 'cs_test',
}

const props: Step5ConfirmProps = {
  state: 'complete',
  sessionId: 'cs_test',
  sale,
  statusRefreshFailed: false,
  horseName: 'Mulan The Brave (NZ)',
  trainer: 'Kevin & Stephen Gray',
}

describe('Slice 11-5 confirmation and footer ownership', () => {
  it('shows the legacy-style completion tick and a scannable ownership record', () => {
    const html = renderToStaticMarkup(createElement(Step5Confirm, props))
    expect(html).toContain('You’re in. Welcome to the Mulan The Brave (NZ) syndicate.')
    expect(html).toContain('Stake active')
    expect(html).toContain('border-status-active')
    expect(html).toContain('shadow-glow-success')
    expect(html).toContain('Holding record')
    expect(html).toContain('>$33<')
    expect(html).not.toContain('NZD')
    expect(html).toContain('>Contract reference</dt>')
    expect(html).toContain('>Your stake</dt>')
    expect(html).toContain('>Initial payment</dt>')
    expect(html).toContain('Document hashes (SHA-256)')
    expect(html).toContain('<details')
    expect(html).not.toContain('Go to MyStable')
    expect(html).not.toContain('Back to horse')
    expect(html).not.toContain('Return to Marketplace')
  })

  it('renders the ranked completion exits separately for the pinned footer', () => {
    const html = renderToStaticMarkup(
      createElement(Step5CompletionActions, {}),
    )
    expect(html).toContain('Go to MyStable')
    expect(html).toContain('Return to Marketplace')
    expect(html).toContain('href="/marketplace"')
    expect(html).not.toContain('Back to horse')
    expect(html.indexOf('Go to MyStable')).toBeLessThan(html.indexOf('Return to Marketplace'))
    expect(html).toContain('grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]')
    expect(html).not.toContain('grid-cols-1')
  })

  it('never renders raw settlement status errors', () => {
    const html = renderToStaticMarkup(
      createElement(Step5Confirm, {
        ...props,
        state: 'confirming',
        statusRefreshFailed: true,
      }),
    )
    expect(html).toContain('We couldn’t refresh your payment status. Please try again.')
    expect(html).not.toContain('Stripe webhook signature verification failed')
  })

  it('never offers MyStable while pending or in exception', () => {
    const settling = renderToStaticMarkup(
      createElement(Step5Confirm, { ...props, state: 'settling', sale: null }),
    )
    expect(settling).toContain('Your payment is settling')
    expect(settling).not.toContain('Go to MyStable')

    const exception = renderToStaticMarkup(
      createElement(Step5Confirm, { ...props, state: 'exception', sale: null }),
    )
    expect(exception).toContain('Your payment needs review')
    expect(exception).toContain('Have Evolution Stables get in touch')
    expect(exception).toContain('mailto:info@evolutionstables.nz?subject=')
    expect(exception).toContain('status-pending')
    expect(exception).not.toContain('text-destructive')
    expect(exception).not.toContain('Go to MyStable')

    const source = read('src/components/purchase/Step5Confirm.tsx')
    expect(source).toContain("if (state === 'exception')")
    expect(source).toContain('step5Copy.exceptionHeading')
    expect(source).not.toContain('{exits}')
  })

  it('uses the pinned footer for the completion pair and pre-completion status', () => {
    const journey = read('src/components/purchase/PurchaseJourney.tsx')
    expect(journey).toContain('footerSlot')
    expect(journey).toContain('const completedOwnership =')
    expect(journey).toContain('completedOwnership !== null')
    expect(journey).toContain('sale={completedOwnership}')
    expect(journey).toContain("stage === 'confirm'")
    expect(journey).toContain('flex min-h-0 flex-1 flex-col transition duration-step')
    expect(journey).toContain('<Step5CompletionActions />')
    expect(journey).toContain('label: step5Copy.refreshAction')
    expect(journey).not.toContain('Check purchase status')
  })
})
