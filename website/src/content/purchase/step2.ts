export const step2Copy = {
  requiredHeading: 'Confirm your identity',
  verifiedHeading: 'Identity verified',
  failedHeading: 'There was an issue with your verification.',
  introduction:
    'Before we go any further, we need to confirm who you are. Next, you’ll be redirected to Stripe to complete your identity verification.',
  providerHeading: 'Powered by',
  privacy:
    'Your ID and biometric information are encrypted and handled under the NZ Privacy Act 2020, and collected in compliance with NZTR syndication requirements.',
  pendingHeading: 'Verification in progress',
  pendingBody:
    'Return to your open Stripe session to finish where you left off, or check your status below.',
  verifiedName: (name: string) => `Legal name · ${name}`,
  verifiedDocumentBody:
    'This name will appear on your syndicate documents.',
  verifiedConfirmationPrefix: 'I confirm I am',
  verifiedConfirmationSuffix: 'and this verified identity belongs to this account.',
  verifiedConfirmation: (name: string) =>
    `I confirm I am ${name} and this verified identity belongs to this account.`,
  missingName:
    'Stripe verified your identity but did not return a legal name. Re-run identity verification to continue.',
  failureBody:
    'Someone from Evolution Stables will be in touch shortly to sort it out. You don’t need to do anything else for now.',
  failureFallback:
    'We couldn’t log this automatically — please contact support.',
  supportAction: 'Contact support',
  returnAction: 'Return to Marketplace',
  handoffHeading: 'Continue on your phone or this browser',
  handoffBody:
    'Open the link below on a device with a camera, or continue in this tab.',
  handoffSession: (id: string) => `Session ${id}`,
  handoffAction: 'Open Stripe Identity',
  startAction: 'Start identity verification',
  checkStatusAction: 'Check status',
  continueAction: (name: string) => `Continue as ${name}`,
} as const
