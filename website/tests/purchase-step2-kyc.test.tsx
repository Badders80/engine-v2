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

    expect(required).toContain('>Powered by<')
    expect(required).toContain('/brand/providers/stripe-wordmark-blurple.svg')
    expect(required).toContain('alt="Stripe"')
    expect(required).toContain('Your ID and biometric information are encrypted')
    expect(required).toContain('collected in compliance with NZTR syndication requirements.')
    expect(required).toContain('Next, you’ll be redirected to Stripe to complete your identity verification.')
    expect(required).not.toContain('Ready when you are')
    expect(required.toLowerCase()).not.toContain('payment')
    expect(pending).toContain('>Powered by<')
    expect(verified).toContain('>Powered by<')
    expect(failed).toContain('>Powered by<')
  })

  it('keeps the readiness introduction and privacy line in one state-specific place', () => {
    const required = render()
    const verified = render({ kycState: 'verified', legalName: 'ALEXANDER BADDELEY' })
    const pending = render({ kycState: 'verification-pending' })
    const failed = render({ kycState: 'failed', failureNotified: true })

    expect((required.match(/Your ID and biometric information are encrypted/g) ?? []).length).toBe(1)
    expect((verified.match(/Your ID and biometric information are encrypted/g) ?? []).length).toBe(1)
    expect(required).toContain('Next, you’ll be redirected to Stripe to complete your identity verification.')
    expect(pending).not.toContain('Next, you’ll be redirected to Stripe to complete your identity verification.')
    expect(verified).not.toContain('Next, you’ll be redirected to Stripe to complete your identity verification.')
    expect(failed).not.toContain('Next, you’ll be redirected to Stripe to complete your identity verification.')
    expect(verified.indexOf('Identity verified')).toBeLessThan(
      verified.indexOf('data-testid="stripe-identity-attribution"'),
    )
    expect(verified).toContain(
      'data-testid="stripe-identity-attribution" class="rounded-md border border-border bg-raised p-4 text-left"',
    )
    // Conversational state copy stays unboxed; only the Stripe provider block sits in a raised panel.
    expect((required.match(/bg-raised/g) ?? []).length).toBe(1)
    expect((pending.match(/bg-raised/g) ?? []).length).toBe(1)
    expect((verified.match(/bg-raised/g) ?? []).length).toBe(1)
    expect((failed.match(/bg-raised/g) ?? []).length).toBe(1)
  })

  it('uses a state-aware heading and highlights the verified legal name in the confirmation', () => {
    const html = render({ kycState: 'verified', legalName: 'ALEXANDER BADDELEY' })
    expect(html).toContain('Identity verified')
    expect(html).not.toContain('Legal name ·')
    expect(html).toContain('I confirm I am <span class="font-medium text-heading">ALEXANDER BADDELEY</span>')
  })

  it('uses the calm amber recovery seal and hides support link unless notification failed', () => {
    const notified = render({ kycState: 'failed', failureNotified: true })
    expect(notified).toContain('bg-status-pending/15 blur-xl')
    expect(notified).toContain('border-status-pending')
    expect(notified).toContain('text-status-pending')
    expect(notified).not.toContain('text-destructive')
    expect(notified).toContain('There was an issue with your verification.')
    expect(notified).toContain('Someone from Evolution Stables will be in touch shortly to sort it out.')
    expect(notified.toLowerCase()).not.toContain('payment')
    expect(notified).not.toContain('Contact support')

    const fallback = render({ kycState: 'failed', failureNotified: false })
    expect(fallback).toContain('Contact support')
    expect(fallback).toContain('mailto:info@evolutionstables.nz')
    expect(fallback).toContain('Identity%20verification%20support')
  })


  it('keeps payment language out of Step 2 and sends the failed footer to the marketplace', () => {
    const journey = readFileSync(
      resolve(APP_ROOT, 'src/components/purchase/PurchaseJourney.tsx'),
      'utf8',
    )
    expect(journey).toContain("stage === 'confirm' || stage === 'kyc' ? null")
    expect(journey).toContain("href: '/marketplace',")
    const failedBlock = journey.slice(
      journey.indexOf("if (kycState === 'failed')"),
      journey.indexOf("if (!nameReady)", journey.indexOf("if (kycState === 'failed')")),
    )
    expect(failedBlock).not.toContain('/marketplace/${preview.horse.slug}')
  })
})
