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
  failureNotified: boolean
  identityConfirmed: boolean
  onIdentityConfirmed: (confirmed: boolean) => void
}

/**
 * Step 2 — the identity gate.
 *
 * The provider handoff, pending resume, verified legal-name confirmation and
 * honest failure handoff all share the journey's one pinned footer action.
 */
export function Step2Kyc({
  kycState,
  verificationUrl,
  verificationSessionId,
  documentsMessage,
  legalName,
  failureNotified,
  identityConfirmed,
  onIdentityConfirmed,
}: Step2KycProps) {
  const verified = kycState === 'verified'
  const failed = kycState === 'failed'
  const pending = kycState === 'verification-pending'
  const handoff = !verified && !failed && verificationUrl !== null

  return (
    <section
      className="mx-auto w-full max-w-[360px] rounded-lg border border-border bg-surface p-5"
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
        before payment. Nothing is charged.
      </p>

      {verified ? (
        <div className="mt-5 rounded-lg border border-border bg-raised p-5">
          <p className="text-body font-medium text-heading">
            Your identity is verified on this account.
          </p>
          <p className="mt-2 text-micro font-light leading-body text-muted-foreground">
            Legal name from identity · {legalName ?? 'Unavailable'}
          </p>
          {legalName === null ? (
            <p className="mt-2 text-body-small font-light leading-body text-ink">
              Stripe verified your identity but did not return a legal name. Re-run identity
              verification to continue.
            </p>
          ) : (
            <>
              <p className="mt-2 text-body-small font-light leading-body text-ink">
                This verified name will appear on your documents.
              </p>
              <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={identityConfirmed}
                  onChange={(event) => onIdentityConfirmed(event.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
                />
                <span className="text-body-small font-light leading-body text-ink">
                  I confirm I am {legalName} and this verified identity belongs to this account.
                </span>
              </label>
            </>
          )}
        </div>
      ) : null}

      {failed ? (
        <div className="mt-5 rounded-lg border border-border bg-raised p-5">
          <p className="text-body font-medium text-heading">
            We couldn’t complete your identity check today.
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            No payment has been taken.
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            {failureNotified
              ? 'Evolution Stables has been notified and will review what happened.'
              : 'Evolution Stables could not record the notification yet. Please return to the Marketplace and contact support.'}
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
            Check the retained Stripe session to continue where you left off.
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

      <p className="mt-4 text-micro font-light leading-body text-muted-foreground">
        Encrypted and handled under the NZ Privacy Act 2020.
      </p>
    </section>
  )
}
