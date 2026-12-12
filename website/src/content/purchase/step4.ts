export const step4Copy = {
  heading: 'Complete your initial payment',
  introduction: (stake: string) =>
    `Checkout opens securely in Stripe. Your ${stake} stake is reserved while your session is active.`,
  yourStake: 'Your stake',
  investorReturn: 'Investor return',
  leaseExpiry: 'Lease expiry',
  initialPayment: 'Initial payment',
  monthlyThereafter: 'Monthly thereafter',
  gstIncluded: 'GST incl.',
  fromNextMonth: 'from next month',
  providerHeading: 'Processed by Stripe',
  providerBody:
    'Card details are entered directly on Stripe’s hosted checkout and are never stored by Evolution Stables.',
  supportPrompt: 'Having trouble paying?',
  supportAction: 'Have Evolution get in touch',
  supportEmail: 'support@evolutionstables.nz',
  payAction: (money: string) => `Pay ${money} initial payment`,
  openingAction: 'Opening Stripe Checkout…',
  recoveryHeading: 'Payment wasn’t completed',
  recoveryBody:
    'No charge was made. You can try again below, or request a quick call from the Evolution Stables team to help get it sorted.',
  recoveryDetail: 'No payment was taken.',
  retryAction: 'Try again',
  helpAction: 'Have Evolution get in touch',
  returnAction: 'Return to Marketplace',
  stalledHeading: 'Checkout session paused',
  stalledBody:
    'Your payment wasn’t completed and no charge was made. Reopen Stripe Checkout to finish.',
  stalledAction: 'Open Stripe Checkout',
  legalAccepted: (version: string) => `Legal pack ${version} accepted`,
} as const
