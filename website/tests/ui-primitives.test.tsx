import React, { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Step1Terms } from '../src/components/purchase/Step1Terms'
import { Button, GlowPill } from '../src/components/ui/Button'
import { FigureRow, MoneyFigure } from '../src/components/ui/FigureRow'
import { FormField } from '../src/components/ui/FormField'

describe('UI primitives — Button, FigureRow, FormField, and Step 1 stake editor', () => {
  it('enforces DESIGN.md button weight hierarchy, inner label lift, and active press', () => {
    const solid = renderToStaticMarkup(<Button fullWidth>Primary</Button>)
    expect(solid).toContain('label-action')
    expect(solid).toContain('bg-heading')
    expect(solid).toContain('active:scale-press')
    expect(solid).toContain('group-hover:scale-lift')

    const ghost = renderToStaticMarkup(<Button variant="ghost">Secondary</Button>)
    expect(ghost).toContain('label-eyebrow')
    expect(ghost).not.toContain('label-action')
    expect(ghost).toContain('active:scale-press')

    const glow = renderToStaticMarkup(<GlowPill>Explore</GlowPill>)
    expect(glow).toContain('bg-gold')
    expect(glow).toContain('group-hover:scale-lift')
  })

  it('renders FigureRow variants and MoneyFigure without trailing NZD', () => {
    const html = renderToStaticMarkup(
      createElement(
        'dl',
        {},
        createElement(FigureRow, {
          variant: 'heading',
          bordered: true,
          label: 'Initial Payment',
          description: 'Five months upfront',
          value: createElement(MoneyFigure, { value: 330 }),
        }),
        createElement(FigureRow, {
          variant: 'return',
          label: 'Investor Return',
          qualifier: 'Gross Stakes',
          value: createElement('span', {}, '75%'),
        }),
      ),
    )

    expect(html).toContain('>$330<')
    expect(html).not.toContain('NZD')
    expect(html).toContain('label-eyebrow text-heading">Initial Payment')
    expect(html).toContain('label-action text-spot-mint">Investor Return')
    expect(html).toContain('Gross Stakes')
  })

  it('renders FormField field and capsule variants with accessible labels and errors', () => {
    const field = renderToStaticMarkup(
      createElement(FormField, {
        id: 'investor-email',
        label: 'Email address',
        type: 'email',
        error: 'Enter a valid email address.',
      }),
    )
    expect(field).toContain('for="investor-email"')
    expect(field).toContain('aria-invalid="true"')
    expect(field).toContain('role="alert"')

    const capsule = renderToStaticMarkup(
      createElement(FormField, {
        id: 'notify-email',
        variant: 'capsule',
        placeholder: 'you@example.co.nz',
        'aria-label': 'Email address',
        submitLabel: 'Keep me posted',
      }),
    )
    expect(capsule).toContain('Keep me posted')
    expect(capsule).toContain('label-eyebrow')
  })

  it('renders Step 1 click-to-type stake button and tactile steppers', () => {
    const html = renderToStaticMarkup(
      createElement(Step1Terms, {
        ladder: [0.1, 0.2, 0.5, 1],
        offer: {
          horseName: 'Mulan The Brave (NZ)',
          slug: 'mulan-the-brave',
          listedStake: 5,
          remainingStake: 4.9,
          minimumStake: 0.1,
          step: 0.1,
          investorSplit: 75,
          campaignEnd: 'Jun 2027',
          campaignEndDate: '2027-06-30',
          distributionSchedule: 'quarterly',
          syndicateSize: 5,
        },
        refundSentence: 'Pro-rata refund.',
        selectedStake: 0.2,
        quote: { stake: 0.2, monthlyNzd: 14, initialNzd: 66 },
        remainingLeaseMonths: 6,
        stakeUpdating: false,
        onSelectStake: () => {},
      }),
    )

    expect(html).toContain('aria-label="Edit stake percentage"')
    expect(html).toContain('aria-label="Decrease stake"')
    expect(html).toContain('aria-label="Increase stake"')
    expect(html).toContain('Finishes in 6 months')
    expect(html).toContain('0.20%')
    expect(html).toContain('Min 0.10% · Max 4.90%')
    expect(html).toContain('75%')
    expect(html).toContain('text-section-heading')
    expect(html).toContain('active:scale-press')
  })
})
