export const step1Copy = {
  monthlyFeeLabel: 'Monthly fee',
  stakeLabel: 'Your stake',
  minimumStake: (value: string) => `Min ${value}`,
  maximumStake: (value: string) => `Max ${value}`,
  initialPaymentLabel: 'Initial payment',
  initialPaymentDescription:
    '5 months — 3-month refundable deposit, 1 month in advance, and the current period',
  monthlyThereafterLabel: 'Monthly thereafter',
  monthlyThereafterDescription:
    'Billed on the 1st of each month, starting next month',
  leaseExpiryLabel: 'Lease expiry',
  investorReturnLabel: 'Investor return',
  investorReturnValue: (percent: string) => `${percent} Gross Stakes`,
  investorReturnDescription:
    'Proportionate to investment & based on NZTR results',
  governanceHeading: 'Syndicate Governance · How it works',
  governanceBody: [
    'Our ownership model is predictable by design—with a fixed monthly fee, a fixed term, and a fixed share of stakes won. There are no hidden costs or surprise bills, and clear provisions for clean exits if the horse is retired or your plans change.',
  ],
  governanceAuthority:
    'Evolution Stables is an NZTR-authorised syndicator.',
  retailRate: (money: string) => `${money} per 1.00% per month retail rate`,
  signedOutAction: 'Sign in to continue',
  signedInAction: 'Continue to identity',
  reviewAfterIdentity:
    'You’ll review the Product Disclosure Statement and Syndicate Agreement after verifying your identity.',
  perMonthForStake: (stake: string) => `Per month, for a ${stake} stake`,
  finishesIn: (months: number) =>
    `Finishes in ${String(months)} ${months === 1 ? 'month' : 'months'}`,
  decreaseStakeAria: 'Decrease stake',
  increaseStakeAria: 'Increase stake',
  editStakeAria: 'Edit stake percentage',
  enterStakeAria: 'Enter stake percentage',
  currentStep: 'Investment terms',
  pageHeading: (horse: string) => `Investment terms for ${horse}`,
} as const
