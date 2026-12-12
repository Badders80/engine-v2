export const step3Copy = {
  heading: 'Review your Investor Pack',
  introduction:
    'Read both documents below and accept the declarations to record your agreement before payment.',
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
  stakeLine: (stake: string, syndicateSize: string) =>
    `Your stake: ${stake} fixed-term leasehold (of ${syndicateSize} total syndicate)`,
  initialPaymentLine: (money: string) =>
    `Initial payment: ${money} (3-month deposit, 1 month in advance, plus current month)`,
  monthlyFeeLine: (money: string) =>
    `Monthly fee: ${money}/month from next month (GST inclusive)`,
  leaseExpiryLine: (expiry: string, months: number | null) =>
    `Lease expiry: ${expiry}${months === null ? '' : ` (${months} months remaining)`}`,
  investorReturnLine: (returnPct: string) =>
    `Investor return: Proportional share of ${returnPct} gross official NZTR stakes`,
  howItWorksHeading: 'How it works',
  howItWorksBody: (distributionSchedule: string) =>
    `Stakes are distributed ${distributionSchedule} based on official NZTR results. If the horse is retired or the lease ends early, monthly billing stops and any unused prepaid months and deposit reserve are refunded pro-rata once final care accounts are settled.`,
  legalBoundary:
    'Provisions for exiting early, missed payments, defaults, and more are detailed in the Product Disclosure Statement and the Syndicate Agreement. Investors must be paid-up syndicate members for two full calendar months before a race to be eligible for distributions.',
  productDisclosureStatement: 'Product Disclosure Statement',
  syndicateAgreement: 'Syndicate Agreement',
  version: (version: string) => `Version ${version}`,
  review: 'Review',
  complete: 'Complete',
  locked: 'Locked',
  lockedUntilPds: 'Unlocks after PDS',
  lockedUntilPdsAccepted: 'Locked until the PDS is read and accepted',
  accepted: 'Accepted',
  readToAccept: 'Read to the end to accept',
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
  legalNameLine: (name: string) => `Legal name from identity · ${name}`,
  unavailable: (label: string) => `${label} unavailable`,
  missingRequiredData: (label: string) => `Missing required Term Sheet data: ${label}`,
} as const
