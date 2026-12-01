import { describe, expect, it } from 'vitest'

import { ctaLabelForStatus } from '../src/lib/horseCta'

describe('horse page CTA', () => {
  it('offers ownership only when an available listing has capacity', () => {
    expect(ctaLabelForStatus('available', 0.5)).toBe('Become an owner')
  })

  it('uses non-binding notification intent when available capacity is zero', () => {
    expect(ctaLabelForStatus('available', 0)).toBe('Notify me')
  })

  it('never presents unavailable statuses as an ownership CTA', () => {
    expect(ctaLabelForStatus('coming_soon', 5)).toBe('Register interest')
    expect(ctaLabelForStatus('fully_allocated', 0)).toBe('Notify me')
    expect(ctaLabelForStatus('completed', 0)).toBe('Notify me')
  })
})
