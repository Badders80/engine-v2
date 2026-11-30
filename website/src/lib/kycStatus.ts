/**
 * The KYC value vocabulary (Sprint 01). One authority, like `lib/status.ts`
 * for the listing-status vocabulary: every consumer of an account's
 * `kyc_status` imports these names instead of re-typing the enum.
 */

export const KYC_STATUS_VALUES = ['unverified', 'pending', 'failed', 'verified'] as const

export const KYC_PENDING: KycStatus = 'pending'

export type KycStatus = (typeof KYC_STATUS_VALUES)[number]

/**
 * The purchase journey's KYC projection: what the Verify and Sign step renders
 * from an account's stored status. Checkout stays blocked for anything that is
 * not `verified`.
 */
export function kycView(kycStatus: string): KycStatus | 'unknown' {
  if (!(KYC_STATUS_VALUES as readonly string[]).includes(kycStatus)) return 'unknown'
  return kycStatus as KycStatus
}
