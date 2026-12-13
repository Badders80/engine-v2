export const step1Copy = {
  monthlyFeeLabel: 'Monthly fee',
  stakeLabel: 'Your stake',
  minimumStake: (value: string) => `Min ${value}`,
  maximumStake: (value: string) => `Max ${value}`,
  initialPaymentLabel: 'Initial payment',
  initialPaymentDescription:
    '3-month deposit (covers your final 3 months), plus 1 month in advance, and the current month',
  monthlyThereafterLabel: 'Monthly thereafter',
  monthlyThereafterDescription:
    'Billed on the 1st of each month, starting next month',
  leaseExpiryLabel: 'Lease expiry',
  investorReturnLabel: 'Investor return',
  investorReturnDescription:
    'of gross stakes won, from official NZTR results',
  governanceHeading: 'Syndicate Governance · How it works',
  governanceBody: [
    'Fixed monthly fee — no unexpected bills.',
    'Fixed return — know exactly what you get when your horse wins.',
    'Clear rules for the what-ifs — provisions for injury, retirement, and early exit take the guesswork out of ownership.',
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
