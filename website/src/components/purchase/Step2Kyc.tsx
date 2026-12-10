'use client'

import Image from 'next/image'
import React from 'react'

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

const SUPPORT_HREF =
  'mailto:support@evolutionstables.nz?subject=Identity%20verification%20support'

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
      className="mx-auto flex min-h-full w-full max-w-[360px] flex-col justify-center gap-6 text-center"
      aria-labelledby="identity-gate-heading"
    >
      <div>
        <h2
          id="identity-gate-heading"
          className="text-card-heading font-light leading-heading text-heading"
        >
          {verified ? 'Identity verified' : 'Confirm your identity'}
        </h2>
        <p className="mt-3 text-body-small font-light leading-body text-ink">
          Stripe Identity verifies your live driver licence or passport photo and biometric selfie
          before payment.
        </p>
      </div>

      {!verified && !failed ? (
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
          <Image
            src="/brand/providers/stripe-wordmark.svg"
            alt=""
            aria-hidden="true"
            width={120}
            height={50}
            unoptimized
            className="h-5 w-auto"
          />
          <p className="mt-3 text-body font-medium text-heading">
            Identity verification powered by Stripe
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            Stripe checks your identity document and selfie. Nothing is charged at this step.
          </p>
        </div>
      ) : null}

      {verified ? (
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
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
        <div
          className="rounded-lg border border-status-pending/40 bg-status-pending/10 p-5 text-left"
          aria-live="polite"
        >
          <p className="text-body font-medium text-status-pending">
            We couldn’t verify your identity today.
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            No payment has been taken.
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            {failureNotified
              ? 'Evolution Stables has been notified and will review what happened.'
              : 'Evolution Stables could not record the notification yet. Please contact support.'}
          </p>
          <a
            href={SUPPORT_HREF}
            className="label-action mt-4 inline-flex min-h-11 items-center text-status-pending transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            Contact support
          </a>
        </div>
      ) : null}

      {handoff ? (
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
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
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
          <p className="text-body font-medium text-heading">Verification is in progress.</p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            Check the retained Stripe session to continue where you left off.
          </p>
        </div>
      ) : null}

      {!verified && !failed && !handoff && !pending ? (
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
          <p className="text-body font-medium text-heading">Ready when you are.</p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            Nothing leaves this page until you start. Identity is confirmed once.
          </p>
        </div>
      ) : null}

      {documentsMessage !== null ? (
        <div
          role="alert"
          className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3 text-left"
        >
          <p className="text-body-small font-medium text-destructive">{documentsMessage}</p>
        </div>
      ) : null}

      <p className="text-micro font-light leading-body text-muted-foreground">
        Encrypted and handled under the NZ Privacy Act 2020.
      </p>
    </section>
  )
}
