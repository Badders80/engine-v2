import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createElement } from 'react'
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
  it('uses one centred 416px gate with no outer card and no duplicate step or status badge', () => {
    const html = render()
    expect(html).toContain('mx-auto flex min-h-full w-full max-w-[416px] flex-col justify-center')
    expect(html).not.toContain('rounded-lg border border-border bg-surface p-5')
    expect(html).not.toContain('Step 2 · Identity')
    expect(html).not.toContain('COMPLETED')
    expect(html).not.toContain('AVAILABLE')
    expect(html).toContain('Confirm your identity')
  })

  it('shows Stripe Identity with privacy copy in every identity state', () => {
    const required = render()
    const pending = render({ kycState: 'verification-pending' })
    const verified = render({ kycState: 'verified', legalName: 'ALEXANDER BADDELEY' })
    const failed = render({ kycState: 'failed', failureNotified: true })

    expect(required).toContain('>Verified by<')
    expect(required).toContain('/brand/providers/stripe-wordmark-blurple.svg')
    expect(required).toContain('alt="Stripe"')
    expect(required).toContain('Your ID and biometric information are encrypted')
    expect(required).toContain('A quick photo ID and selfie check')
    expect(required.toLowerCase()).not.toContain('payment')
    expect(pending).toContain('>Verified by<')
    expect(verified).toContain('>Verified by<')
    expect(failed).toContain('>Verified by<')
  })

  it('keeps the readiness introduction and privacy line in one state-specific place', () => {
    const required = render()
    const verified = render({ kycState: 'verified', legalName: 'ALEXANDER BADDELEY' })
    const pending = render({ kycState: 'verification-pending' })
    const failed = render({ kycState: 'failed', failureNotified: true })

    expect((required.match(/Your ID and biometric information are encrypted/g) ?? []).length).toBe(1)
    expect((verified.match(/Your ID and biometric information are encrypted/g) ?? []).length).toBe(1)
    expect(required).toContain('A quick photo ID and selfie check')
    expect(pending).not.toContain('A quick photo ID and selfie check')
    expect(verified).not.toContain('A quick photo ID and selfie check')
    expect(failed).not.toContain('A quick photo ID and selfie check')
    expect(verified.indexOf('Your identity is verified')).toBeLessThan(
      verified.indexOf('data-testid="stripe-identity-attribution"'),
    )
    expect(verified).toContain(
      'data-testid="stripe-identity-attribution" class="text-left"',
    )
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
    expect(html).toContain('Our team has been notified')
    expect(html.toLowerCase()).not.toContain('payment')
    expect(html).toContain('Contact support')
    expect(html).toContain('mailto:support@evolutionstables.nz')
    expect(html).toContain('Identity%20verification%20support')
  })


  it('keeps payment language out of Step 2 and sends the failed footer to the marketplace', () => {
    const journey = readFileSync(
      resolve(APP_ROOT, 'src/components/purchase/PurchaseJourney.tsx'),
      'utf8',
    )
    expect(journey).toContain("stage === 'confirm' || stage === 'kyc' || packVersion === null ? null")
    expect(journey).toContain("href: '/marketplace',")
    const failedBlock = journey.slice(
      journey.indexOf("if (kycState === 'failed')"),
      journey.indexOf("if (!nameReady)", journey.indexOf("if (kycState === 'failed')")),
    )
    expect(failedBlock).not.toContain('/marketplace/${preview.horse.slug}')
  })
})
