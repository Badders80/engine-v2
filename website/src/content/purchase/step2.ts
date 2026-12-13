export const step2Copy = {
  requiredHeading: 'Confirm your identity',
  verifiedHeading: 'Identity verified',
  failedHeading: 'We couldn’t verify your identity',
  introduction:
    'A quick photo ID and selfie check via Stripe Identity before you sign.',
  providerHeading: 'Verified by',
  privacy:
    'Your ID and biometric information are encrypted and handled under the NZ Privacy Act 2020.',
  readyHeading: 'Ready when you are',
  readyBody:
    'Once verified, you won’t need to repeat this for future stakes.',
  pendingHeading: 'Verification in progress',
  pendingBody:
    'Return to your open Stripe session to finish where you left off, or check your status below.',
  verifiedHeadingCard: 'Your identity is verified',
  verifiedName: (name: string) => `Legal name · ${name}`,
  verifiedDocumentBody:
    'This name will appear on your syndicate documents.',
  verifiedConfirmation: (name: string) =>
    `I confirm I am ${name} and this verified identity belongs to this account.`,
  missingName:
    'Stripe verified your identity but did not return a legal name. Re-run identity verification to continue.',
  failureBody:
    'Our team has been notified and will review what happened.',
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
