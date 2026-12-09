import { describe, expect, it } from 'vitest'

import { MULAN_PURCHASE_PREVIEW, buildStakeLadder } from '../src/lib/purchasePreview'

describe('purchase stake ladder', () => {
  it('builds every one-cent stake step instead of stopping at the old 24-entry cap', () => {
    expect(buildStakeLadder(0.01, 0.25, 0.01)).toEqual([
      0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09,
      0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.18, 0.19,
      0.2, 0.21, 0.22, 0.23, 0.24, 0.25,
    ])
  })

  it('uses the restored commercial controls and never emits a zero-dollar preview row', () => {
    expect(MULAN_PURCHASE_PREVIEW.offer.minimumStake).toBe(1)
    expect(MULAN_PURCHASE_PREVIEW.offer.step).toBe(0.5)
    expect(MULAN_PURCHASE_PREVIEW.quotes.map((quote) => quote.stake)).toEqual([
      1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5,
    ])
    expect(MULAN_PURCHASE_PREVIEW.quotes.every((quote) => quote.initialNzd > 0)).toBe(true)
    expect(MULAN_PURCHASE_PREVIEW.quotes.every((quote) => quote.monthlyNzd > 0)).toBe(true)
  })
})
