export const step3Copy = {
  heading: 'Review your Investor Pack',
  introduction:
    'For full terms and investment details, review and accept both the Product Disclosure Statement and Syndicate Agreement below before payment.',
  termSheetHeading: 'Term Sheet',
  assetLine: (microchip: string | null, lifeNumber: string | null, trainer: string | null) =>
    [
      microchip ? `Microchip ${microchip}` : null,
      lifeNumber ? `Life number ${lifeNumber}` : null,
      trainer ? `Trainer ${trainer}` : null,
    ]
      .filter((value): value is string => value !== null)
      .join(' · '),
  commercialsHeading: 'Commercials',
  stakeLabel: 'Your stake',
  stakeDetail: (stake: string, syndicateSize: string) =>
    `${stake} fixed-term leasehold (of ${syndicateSize} total syndicate)`,
  initialPaymentLabel: 'Initial payment',
  initialPaymentDetail: (money: string) =>
    `${money} (3-month refundable deposit, current month, and 1 month in advance)`,
  monthlyFeeLabel: 'Monthly fee',
  monthlyFeeDetail: (money: string, monthYear: string) =>
    `${money}/month from 1st ${monthYear} (GST inclusive)`,
  leaseExpiryLabel: 'Lease expiry',
  leaseExpiryDetail: (expiry: string, months: number | null) =>
    `${expiry}${months === null ? '' : ` (${months} months remaining)`}`,
  investorReturnLabel: 'Investor return',
  investorReturnDetail: (returnPct: string) =>
    `Proportional share of ${returnPct} gross official NZTR stakes`,
  investorReturnPrefix: 'Proportional share of',
  investorReturnSuffix: 'gross official NZTR stakes',
  stakeLine: (stake: string, syndicateSize: string) =>
    `Your stake: ${stake} fixed-term leasehold (of ${syndicateSize} total syndicate)`,
  initialPaymentLine: (money: string) =>
    `Initial payment: ${money} (3-month refundable deposit, current month, and 1 month in advance)`,
  monthlyFeeLine: (money: string) =>
    `Monthly fee: ${money}/month from next month (GST inclusive)`,
  leaseExpiryLine: (expiry: string, months: number | null) =>
    `Lease expiry: ${expiry}${months === null ? '' : ` (${months} months remaining)`}`,
  investorReturnLine: (returnPct: string) =>
    `Investor return: Proportional share of ${returnPct} gross official NZTR stakes`,
  distributionsLabel: 'Distributions:',
  distributionsBody: (distributionSchedule: string) =>
    `Paid ${distributionSchedule} from official NZTR results, provided you’ve been a paid-up member for two full calendar months before a race.`,
  earlyRetirementLabel: 'Early retirement:',
  earlyRetirementBody:
    'If the horse is retired or the lease ends early, billing stops and unused prepaid months and your deposit are refunded pro-rata.',
  exitsAndDefaultsLabel: 'Exits & defaults:',
  exitsAndDefaultsBody:
    'Stakes cannot be transferred without consent, and your deposit may be forfeited on default.',
  faqPrompt: 'Have questions?',
  faqAction: 'Read the ownership FAQ',
  productDisclosureStatement: 'Product Disclosure Statement',
  syndicateAgreement: 'Syndicate Agreement',
  version: (version: string) => `Version ${version}`,
  review: 'Review',
  locked: 'Locked',
  lockedUntilPds: 'Unlocks after PDS',
  accepted: 'Accepted',
  acceptPds: (name: string) =>
    `I, ${name}, have read and agree to be bound by this Product Disclosure Statement.`,
  declarationsHeading: 'Statutory declarations',
  acceptSa: (name: string) =>
    `I, ${name}, confirm these declarations and agree to be bound by this Syndicate Agreement.`,
  scrollToRead: 'Scroll to read',
  documentComplete: 'Document complete',
  continueToEnd: 'Continue to the end',
  endReached: 'End reached',
  scrollHelp: 'Scroll to the end of this document to enable acceptance.',
  reachedEnd: 'You’ve reached the end of this document.',
  reachedEndStatus: 'You have reached the end of this document.',
  acceptAndContinue: 'Accept & continue to payment',
  continueToPayment: 'Continue to payment',
  close: 'Close',
  legalPack: (version: string) =>
    `Legal pack ${version} · Your acceptance is recorded before payment.`,
  bothAccepted: (version: string) =>
    `Legal pack ${version} · Both documents accepted.`,
  unavailable: (label: string) => `${label} unavailable`,
  missingRequiredData: (label: string) => `Missing required Term Sheet data: ${label}`,
} as const
