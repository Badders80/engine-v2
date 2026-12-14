import { describe, expect, it } from 'vitest'

import {
  DEFAULT_STARTING_STAKE,
  MULAN_PURCHASE_PREVIEW,
  buildStakeLadder,
  defaultStakeIndex,
  defaultStartingStake,
  formatPercent,
  formatStake,
  formatWholePercent,
  monthsRemainingInLease,
} from '../src/lib/purchasePreview'

describe('purchase stake ladder', () => {
  it('builds every one-cent stake step instead of stopping at the old 24-entry cap', () => {
    expect(buildStakeLadder(0.01, 0.25, 0.01)).toEqual([
      0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08, 0.09,
      0.1, 0.11, 0.12, 0.13, 0.14, 0.15, 0.16, 0.17, 0.18, 0.19,
      0.2, 0.21, 0.22, 0.23, 0.24, 0.25,
    ])
  })

  it('formats every percentage to two decimal places', () => {
    expect(formatStake(1)).toBe('1.00%')
    expect(formatStake(0.2)).toBe('0.20%')
    expect(formatPercent(75)).toBe('75.00%')
    expect(formatWholePercent(75)).toBe('75%')
  })

  it('uses the one-cent testing controls without rounding the first stake to zero', () => {
    expect(MULAN_PURCHASE_PREVIEW.offer.minimumStake).toBe(0.01)
    expect(MULAN_PURCHASE_PREVIEW.offer.step).toBe(0.01)
    expect(MULAN_PURCHASE_PREVIEW.quotes).toHaveLength(450)
    expect(MULAN_PURCHASE_PREVIEW.quotes[0].stake).toBe(0.01)
    expect(MULAN_PURCHASE_PREVIEW.quotes.at(-1)?.stake).toBe(4.5)
    expect(MULAN_PURCHASE_PREVIEW.quotes.every((quote) => quote.initialNzd > 0)).toBe(true)
    expect(MULAN_PURCHASE_PREVIEW.quotes.every((quote) => quote.monthlyNzd > 0)).toBe(true)
  })

  it('defaults Step 1 to 1.00% when available and falls back to the nearest valid rung otherwise', () => {
    expect(DEFAULT_STARTING_STAKE).toBe(1)
    const previewStakes = MULAN_PURCHASE_PREVIEW.quotes.map((quote) => quote.stake)
    expect(previewStakes[defaultStakeIndex(previewStakes)]).toBe(1)
    expect(defaultStartingStake(buildStakeLadder(0.01, 4.5, 0.01))).toBe(1)
    expect(defaultStartingStake(buildStakeLadder(1, 5, 0.5))).toBe(1)
    expect(defaultStartingStake(buildStakeLadder(0.1, 0.5, 0.1))).toBe(0.5)
    expect(defaultStartingStake(buildStakeLadder(2.5, 5, 0.5))).toBe(2.5)
  })
})

describe('lease months remaining', () => {
  it('counts the current and final calendar months inclusively', () => {
    expect(monthsRemainingInLease('2027-06-30', new Date('2026-12-12T00:00:00Z'))).toBe(7)
    expect(monthsRemainingInLease('2027-01-31', new Date('2026-12-12T00:00:00Z'))).toBe(2)
  })

  it('uses the Auckland calendar month at the year boundary', () => {
    expect(monthsRemainingInLease('2027-06-30', new Date('2026-12-31T12:00:00Z'))).toBe(6)
  })

  it('returns null for ended or invalid dates', () => {
    expect(monthsRemainingInLease('2026-11-30', new Date('2026-12-12T00:00:00Z'))).toBeNull()
    expect(monthsRemainingInLease('not-a-date', new Date('2026-12-12T00:00:00Z'))).toBeNull()
  })
})
