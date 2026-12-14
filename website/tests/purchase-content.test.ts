import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Step4Checkout, type Step4CheckoutProps } from '../src/components/purchase/Step4Checkout'
import {
  purchaseShellCopy,
  purchaseValueSources,
  step0Copy,
  step1Copy,
  step2Copy,
  step3Copy,
  step4Copy,
  step5Copy,
} from '../src/content/purchase'
import { formatStake, formatWholePercent } from '../src/lib/purchasePreview'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const CONTENT_ROOT = join(APP_ROOT, 'src/content/purchase')
const contentSource = readdirSync(CONTENT_ROOT)
  .filter((name) => name.endsWith('.ts'))
  .map((name) => readFileSync(join(CONTENT_ROOT, name), 'utf8'))
  .join('\n')

const step4Props: Step4CheckoutProps = {
  offer: {
    horseName: 'Mulan The Brave (NZ)',
    slug: 'mulan-the-brave',
    listedStake: 5,
    remainingStake: 4.5,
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

describe('Slice A purchase content contract', () => {
  it('locks the five stages and the approved purchase vocabulary', () => {
    expect(purchaseShellCopy.stages).toEqual([
      'Investment terms',
      'Identity verification',
      'Terms & Conditions',
      'Payment',
      'Confirmation',
    ])
    expect(step0Copy.monthlyFeeLabel).toBe('Monthly fee')
    expect(step0Copy.investorReturnLabel).toBe('Investor return')
    expect(step0Copy.leaseExpiryLabel).toBe('Lease expiry')
    expect(step1Copy.initialPaymentLabel).toBe('Initial payment of 5 months upfront')
    expect(step1Copy.monthlyThereafterDescription('Jan 2027')).toBe(
      'Billed on the 1st of each month, starting Jan 2027',
    )
    expect(step1Copy.governanceHeading).toBe('Syndicate Governance · How it works')
    expect(step1Copy.governanceBody).toEqual([
      'Our ownership model is predictable by design—with a fixed monthly fee, a fixed term, and a fixed share of stakes won. There are no hidden costs or surprise bills, and clear provisions for clean exits if the horse is retired or your plans change.',
    ])
    expect(step3Copy.monthlyFeeLine('$65')).toContain('Monthly fee')
    expect(step3Copy.stakeLine(formatStake(1), formatStake(5))).toContain('1.00%')
    expect(step3Copy.investorReturnLine(formatWholePercent(75))).toContain('75%')
    expect(step5Copy.stageLabel).toBe('Confirmation')
  })

  it('uses the approved Step 4 action, visible fallback and mailto prefill', () => {
    const html = renderToStaticMarkup(createElement(Step4Checkout, step4Props))

    expect(step4Copy.helpAction).toBe('Have Evolution Stables get in touch')
    expect(html).toContain('Have Evolution Stables get in touch')
    expect(html).toContain('info@evolutionstables.nz')
    expect(html).toContain('mailto:info@evolutionstables.nz?subject=')
    expect(html).toContain('Horse%3A%20Mulan%20The%20Brave%20(NZ)')
    expect(html).toContain('Stake%3A%200.10%25')
    expect(html).not.toContain('callback')
  })

  it('keeps deferred email and Syndicate Chat claims out of Slice A copy', () => {
    expect(contentSource).not.toMatch(/syndicate chat/i)
    expect(contentSource).not.toMatch(/callback/i)
    expect(contentSource).not.toMatch(/confirmation email/i)
    expect(contentSource).not.toMatch(/email dispatch/i)
  })

  it('documents every dynamic value source and keeps the schedule data-driven', () => {
    for (const placeholder of [
      '{horseLegalName}',
      '{verifiedLegalName}',
      '{trainer}',
      '{microchip}',
      '{lifeNumber}',
      '{distributionSchedule}',
      '{syndicateSize}',
      '{stakePercent}',
      '{initialPayment}',
      '{monthlyPayment}',
      '{campaignEnd}',
      '{remainingLeaseMonths}',
      '{investorReturn}',
    ]) {
      expect(purchaseValueSources[placeholder as keyof typeof purchaseValueSources]).toBeTruthy()
    }

    expect(step3Copy.distributionsBody('monthly')).toContain('Paid monthly')
    expect(step3Copy.distributionsBody('annual')).not.toContain('quarterly')
    expect(purchaseValueSources['{syndicateSize}']).toBe('Listing.listedStake')
  })

  it('marks the final progress stage complete only after a recorded sale', () => {
    const journey = readFileSync(
      join(APP_ROOT, 'src/components/purchase/PurchaseJourney.tsx'),
      'utf8',
    )
    expect(journey).toContain("const finalComplete = finalStage && finalState === 'complete'")
    expect(journey).toContain("step5State === 'complete' && completedOwnership === null")
    expect(step5Copy.completeBody('Kevin & Stephen Gray')).not.toMatch(/chat/i)
    expect(step5Copy.completeBody('Kevin & Stephen Gray')).toContain('Kevin & Stephen Gray')
  })

  it('formats purchase percentages consistently', () => {
    expect(formatStake(1)).toBe('1.00%')
    expect(formatStake(3.6)).toBe('3.60%')
    expect(formatWholePercent(75.4)).toBe('75%')
    expect(step2Copy.introduction.toLowerCase()).not.toContain('payment')
  })
})
