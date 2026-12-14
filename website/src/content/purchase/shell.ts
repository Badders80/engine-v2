export const purchaseShellCopy = {
  back: 'Back',
  signOut: 'Sign out',
  close: 'Close purchase',
  stages: [
    'Investment terms',
    'Identity verification',
    'Terms & Conditions',
    'Payment',
    'Confirmation',
  ] as const,
  progressLabel: 'Purchase progress',
  stepProgress: (step: number, total: number, label: string) =>
    `Step ${String(step)} of ${String(total)} · ${label}`,
  currentStep: 'current step',
  currentStepComplete: 'current step, complete',
  complete: 'complete',
  notStarted: 'not started',
  paymentReview: 'payment review',
  previewState: 'Preview state',
  loadingHeading: 'Loading the live quote',
  loadingBody:
    'The engine sets the price for this offer. Financial figures appear here the moment the quote arrives.',
  quoteErrorHeading: 'The live quote is unavailable',
  quoteRetry: 'Try the quote again',
  compilingHeading: 'Compiling your Investor Pack',
  compilingBody: 'The engine is compiling the Investor Pack for your stake…',
  identityRequiredHeading: 'Complete identity verification to continue',
  identityRequiredBody:
    'The Investor Pack is issued in the legal name returned by your verified identity document.',
  identityRequiredAction: 'Complete identity verification',
  returnToMarketplace: 'Return to Marketplace',
  rerunIdentity: 'Re-run identity verification',
  contactSupport: 'Contact support',
} as const

export type PurchaseStageLabel = (typeof purchaseShellCopy.stages)[number]
