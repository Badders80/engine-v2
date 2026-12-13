export { purchaseShellCopy } from './shell'
export { step0Copy } from './step0'
export { step1Copy } from './step1'
export { step2Copy } from './step2'
export { step3Copy } from './step3'
export { step4Copy } from './step4'
export { step5Copy } from './step5'

/**
 * Every dynamic purchase value has one authoritative source. Components may
 * format these values, but they do not substitute a fixture or hardcoded legal
 * fact when the source is missing.
 */
export const purchaseValueSources = {
  '{horseLegalName}': 'PurchasePreview.horse.legalName',
  '{verifiedLegalName}': 'account.kycVerifiedName',
  '{trainer}': 'Listing.trainer.displayName or Listing.trainer.company',
  '{microchip}': 'Listing.horse.microchip',
  '{lifeNumber}': 'Listing.horse.lifeNumber',
  '{distributionSchedule}': 'Listing.distributionSchedule',
  '{syndicateSize}': 'Listing.listedStake',
  '{stakePercent}': 'StakeQuote.stake',
  '{initialPayment}': 'StakeQuote.initialNzd',
  '{monthlyPayment}': 'StakeQuote.monthlyNzd',
  '{campaignEnd}': 'Listing.endDate',
  '{remainingLeaseMonths}': 'monthsRemainingInLease(Listing.endDate)',
  '{investorReturn}': 'Listing.investorSplit',
} as const
