import { describe, expect, it } from 'vitest'

import { ctaLabelForStatus } from '../src/lib/horseCta'

describe('horse page CTA', () => {
  it('offers ownership only when an available listing has capacity', () => {
    expect(ctaLabelForStatus('available', 0.5)).toBe('BECOME AN OWNER')
  })

  it('uses non-binding notification intent when available capacity is zero', () => {
    expect(ctaLabelForStatus('available', 0)).toBe('NOTIFY ME')
  })

  it('never presents unavailable statuses as an ownership CTA', () => {
    expect(ctaLabelForStatus('coming_soon', 5)).toBe('REGISTER INTEREST')
    expect(ctaLabelForStatus('fully_allocated', 0)).toBe('NOTIFY ME')
    expect(ctaLabelForStatus('completed', null)).toBe('BACK TO MARKETPLACE')
  })
})
