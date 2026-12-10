import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import React, { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import { Step2Kyc, type Step2KycProps } from '../src/components/purchase/Step2Kyc'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))

const base: Step2KycProps = {
  kycState: 'required',
  verificationUrl: null,
  verificationSessionId: null,
  documentsMessage: null,
  legalName: null,
  failureNotified: false,
  identityConfirmed: false,
  onIdentityConfirmed: vi.fn(),
}

const render = (patch: Partial<Step2KycProps> = {}) =>
  renderToStaticMarkup(createElement(Step2Kyc, { ...base, ...patch }))

describe('Sprint 12 Slice 12D identity gate', () => {
  it('uses one centred 360px gate with no outer card and no duplicate step or status badge', () => {
    const html = render()
    expect(html).toContain('mx-auto flex min-h-full w-full max-w-[360px] flex-col justify-center')
    expect(html).not.toContain('rounded-lg border border-border bg-surface p-5')
    expect(html).not.toContain('Step 2 · Identity')
    expect(html).not.toContain('COMPLETED')
    expect(html).not.toContain('AVAILABLE')
    expect(html).toContain('Confirm your identity')
  })

  it('shows Stripe Identity in required and pending states only', () => {
    const required = render()
    const pending = render({ kycState: 'verification-pending' })
    const verified = render({ kycState: 'verified', legalName: 'ALEXANDER BADDELEY' })
    const failed = render({ kycState: 'failed', failureNotified: true })

    expect(required).toContain('Identity verification powered by Stripe')
    expect(required).toContain('/brand/providers/stripe-wordmark.svg')
    expect(required).toContain('Nothing is charged at this step.')
    expect(pending).toContain('Identity verification powered by Stripe')
    expect(verified).not.toContain('Identity verification powered by Stripe')
    expect(failed).not.toContain('Identity verification powered by Stripe')
  })

  it('uses a state-aware heading and carries the verified legal name', () => {
    const html = render({ kycState: 'verified', legalName: 'ALEXANDER BADDELEY' })
    expect(html).toContain('Identity verified')
    expect(html).toContain('ALEXANDER BADDELEY')
    expect(html).toContain('I confirm I am ALEXANDER BADDELEY')
  })

  it('uses the calm amber recovery panel and support route for failed identity', () => {
    const html = render({ kycState: 'failed', failureNotified: true })
    expect(html).toContain('status-pending')
    expect(html).not.toContain('text-destructive')
    expect(html).toContain('No payment has been taken.')
    expect(html).toContain('Contact support')
    expect(html).toContain('mailto:support@evolutionstables.nz')
    expect(html).toContain('Identity%20verification%20support')
  })


  it('uses identity-specific fine print and sends the failed footer to the marketplace', () => {
    const journey = readFileSync(
      resolve(APP_ROOT, 'src/components/purchase/PurchaseJourney.tsx'),
      'utf8',
    )
    expect(journey).toContain(
      'Identity verification is handled by Stripe. No payment is taken at this step.',
    )
    expect(journey).toContain("href: '/marketplace',")
    const failedBlock = journey.slice(
      journey.indexOf("if (kycState === 'failed')"),
      journey.indexOf("if (!nameReady)", journey.indexOf("if (kycState === 'failed')")),
    )
    expect(failedBlock).not.toContain('/marketplace/${preview.horse.slug}')
  })
})
