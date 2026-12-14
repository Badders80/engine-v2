export const step4Copy = {
  heading: 'Complete your initial payment',
  introduction:
    'Next, you’ll be redirected to Stripe to complete your payment. Your stake is reserved while you check out.',
  yourStake: 'Your stake',
  investorReturn: 'Investor return',
  leaseExpiry: 'Lease expiry',
  initialPayment: 'Initial payment',
  monthlyThereafter: 'Monthly thereafter',
  gstIncluded: 'GST incl.',
  startingFirstOf: (monthYear: string) => `starting 1st ${monthYear}`,
  providerHeading: 'Powered by',
  providerBody: (monthly: string, startMonthYear: string, finalMonthYear: string | null) =>
    finalMonthYear !== null
      ? `Card details are entered directly on Stripe’s hosted checkout and not stored by Evolution Stables. Stripe saves your card to automatically bill ${monthly}/month on the 1st of each month from 1st ${startMonthYear} to 1st ${finalMonthYear} (your final month is already covered by the month paid in advance).`
      : `Card details are entered directly on Stripe’s hosted checkout and not stored by Evolution Stables. Stripe saves your card to automatically bill ${monthly}/month on the 1st of each month from 1st ${startMonthYear} (your final month is already covered by the month paid in advance).`,
  supportPrompt: 'Having trouble paying?',
  supportAction: 'Have Evolution Stables get in touch',
  payAction: (money: string) => `Pay ${money} initial payment`,
  openingAction: 'Opening Stripe Checkout…',
  recoveryHeading: 'Payment wasn’t completed',
  recoveryBody:
    'No charge was made. You can try again below, or request a quick call from the Evolution Stables team to help get it sorted.',
  recoveryDetail: 'No payment was taken.',
  retryAction: 'Try again',
  helpAction: 'Have Evolution Stables get in touch',
  returnAction: 'Return to Marketplace',
  stalledHeading: 'Checkout session paused',
  stalledBody:
    'Your payment wasn’t completed and no charge was made. Reopen Stripe Checkout to finish.',
  stalledAction: 'Open Stripe Checkout',
  legalAccepted: (version: string) => `Legal pack ${version} accepted`,
} as const
