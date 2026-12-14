export const step5Copy = {
  stageLabel: 'Confirmation',
  confirmingBadge: 'Confirming',
  confirmingHeading: 'Confirming your payment',
  confirmingBody:
    'We’re waiting on final confirmation from Stripe. Your holding will appear here as soon as the payment is recorded.',
  session: (id: string) => `Session ${id}`,
  refreshAction: 'Refresh status',
  pendingBadge: 'Pending',
  pendingHeading: 'Your payment is settling',
  pendingBody:
    'Stripe is still processing this payment. Your stake will be recorded here automatically once settlement clears.',
  completeBadge: 'Stake active',
  completeHeading: (horse: string) => `You’re in. Welcome to the ${horse} syndicate.`,
  completeBody: (trainer: string | null) =>
    `Your stake is recorded. Your holding and signed Investor Pack are ready in MyStable${
      trainer
        ? `, and you can follow updates from trainer ${trainer}`
        : ''
    }.`,
  holdingHeading: 'Holding record',
  contractReference: 'Contract reference',
  yourStake: 'Your stake',
  initialPayment: 'Initial payment',
  documentHashes: 'Document hashes (SHA-256)',
  pdsHash: 'Product Disclosure Statement',
  saHash: 'Syndicate Agreement',
  executedPackHash: 'Executed Investor Pack',
  myStableAction: 'Go to MyStable',
  marketplaceAction: 'Return to Marketplace',
  exceptionHeading: 'Your payment needs review',
  exceptionBody:
    'We received a payment signal from Stripe, but couldn’t finalise your holding automatically. Please do not pay again — our team has your session details and can resolve this.',
  helpAction: 'Have Evolution Stables get in touch',
  supportAction: 'Have Evolution Stables get in touch',
  statusRefreshError: 'We couldn’t refresh your payment status. Please try again.',
  settlementPending:
    'Payment confirmation is pending from Stripe. This stake is pending settlement and is not recorded until the sale row is written.',
} as const
