import type { DslStatus } from './listings'

/**
 * An available listing can still have zero purchasable stake while open
 * Checkout holds are active. In that state the CTA must express non-binding
 * notification intent, never a second ownership offer.
 */
export function ctaLabelForStatus(status: DslStatus, stakeRemaining: number): string {
  if (status === 'coming_soon') return 'Register interest'
  if (status === 'available' && stakeRemaining > 0) return 'Become an owner'
  return 'Notify me'
}
