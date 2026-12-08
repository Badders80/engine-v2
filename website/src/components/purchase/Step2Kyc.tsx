'use client'

import StatusBadge from '../StatusBadge'
import { SECONDARY_CLASS } from './purchaseUi'
import type { PurchaseKycState } from '../../lib/purchasePreview'

export type Step2KycProps = {
  kycState: PurchaseKycState
  verificationUrl: string | null
  verificationSessionId: string | null
  documentsMessage: string | null
  legalName: string | null
}

/**
 * Step 2 — the identity gate.
 *
 * Four states: landing (nothing has left the page), the Stripe Identity
 * handoff, the returning investor whose identity is already verified, and a
 * failure an operator resolves. The single primary action for this step lives
 * in the journey's sticky footer, so this view never adds a second primary.
 */
export function Step2Kyc({
  kycState,
  verificationUrl,
  verificationSessionId,
  documentsMessage,
  legalName,
}: Step2KycProps) {
  const verified = kycState === 'verified'
  const failed = kycState === 'failed'
  const pending = kycState === 'verification-pending'
  const handoff = !verified && !failed && verificationUrl !== null

  return (
    <section
      className="rounded-lg border border-border bg-surface p-5"
      aria-labelledby="identity-gate-heading"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="label-eyebrow text-gold">Step 2 · Identity</p>
          <h2
            id="identity-gate-heading"
            className="mt-2 text-card-heading font-light leading-heading text-heading"
          >
            Confirm your identity
          </h2>
        </div>
        {verified ? <StatusBadge status="completed" /> : null}
        {!verified && !failed && !pending ? <StatusBadge status="available" /> : null}
      </div>

      <p className="mt-3 text-body-small font-light leading-body text-ink">
        Stripe Identity verifies your live driver licence or passport photo and biometric selfie
        before payment. Nothing is charged, and your signed acceptance stays attached.
      </p>

      {verified ? (
        <div className="mt-5 rounded-lg border border-border bg-raised p-5">
          <p className="text-body font-medium text-heading">
            Your identity is verified on this account.
          </p>
          <p className="mt-2 label-spec text-muted-foreground">
            Legal name from identity · {legalName ?? 'Unavailable'}
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            {legalName === null
              ? 'Stripe verified your identity but did not return a legal name. Re-run identity verification to continue.'
              : 'Continue to the legal documents when you are ready.'}
          </p>
        </div>
      ) : null}

      {failed ? (
        <div className="mt-5 rounded-lg border border-destructive/40 bg-destructive/10 p-5">
          <p className="text-body font-medium text-destructive">
            We could not verify your identity automatically.
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            An operator resolves this manually. Use Check status after the review — your signed
            acceptance is kept.
          </p>
        </div>
      ) : null}

      {handoff ? (
        <div className="mt-5 rounded-lg border border-border bg-raised p-5">
          <p className="label-eyebrow text-muted-foreground">Stripe Identity session</p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            Open this session on the device you want to verify with. Copy the link to your phone, or
            continue in this tab.
          </p>
          {verificationSessionId !== null ? (
            <p className="mt-3 font-mono text-micro text-muted-foreground">
              Session {verificationSessionId}
            </p>
          ) : null}
          <p className="mt-2 font-mono text-micro break-all text-muted-foreground">{verificationUrl}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={verificationUrl ?? '#'}
              target="_blank"
              rel="noreferrer"
              className={SECONDARY_CLASS}
            >
              Open Stripe Identity ↗
            </a>
          </div>
        </div>
      ) : null}

      {!verified && !failed && !handoff && pending ? (
        <div className="mt-5 rounded-lg border border-border bg-raised p-5">
          <p className="text-body font-medium text-heading">Verification is in progress.</p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            You can leave this page and come back when Stripe has completed the check, then use Check
            status. Your signed acceptance is kept.
          </p>
        </div>
      ) : null}

      {!verified && !failed && !handoff && !pending ? (
        <div className="mt-5 rounded-lg border border-border bg-raised p-5">
          <p className="text-body font-medium text-heading">Ready when you are.</p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            Nothing leaves this page until you start. Identity is confirmed once.
          </p>
        </div>
      ) : null}

      {documentsMessage !== null ? (
        <div
          role="alert"
          className="mt-4 rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3"
        >
          <p className="text-body-small font-medium text-destructive">{documentsMessage}</p>
        </div>
      ) : null}

      {/* The single action for this step lives in the journey's sticky footer,
          so this view never adds a second control for the same state. */}

      <p className="mt-4 label-spec text-muted-foreground">
        Encrypted and handled under the NZ Privacy Act 2020.
      </p>
    </section>
  )
}
