'use client'

import Image from 'next/image'
import React from 'react'

import { step2Copy } from '../../content/purchase'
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
      className="mx-auto flex min-h-full w-full max-w-[416px] flex-col justify-center gap-6 text-center"
      aria-labelledby="identity-gate-heading"
    >
      <div>
        <h2
          id="identity-gate-heading"
          className="text-card-heading font-light leading-heading text-heading"
        >
          {verified ? step2Copy.verifiedHeading : failed ? step2Copy.failedHeading : step2Copy.requiredHeading}
        </h2>
        <p className="mt-3 text-body-small font-light leading-body text-ink">
          {step2Copy.introduction}
        </p>
      </div>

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
            {step2Copy.providerHeading}
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            {step2Copy.privacy}
          </p>
      </div>

      {verified ? (
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
          <p className="text-body font-medium text-heading">
            {step2Copy.verifiedHeadingCard}
          </p>
          <p className="mt-2 text-micro font-light leading-body text-muted-foreground">
            {step2Copy.verifiedName(legalName ?? 'Unavailable')}
          </p>
          {legalName === null ? (
            <p className="mt-2 text-body-small font-light leading-body text-ink">
              {step2Copy.missingName}
            </p>
          ) : (
            <>
              <p className="mt-2 text-body-small font-light leading-body text-ink">
                {step2Copy.verifiedDocumentBody}
              </p>
              <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={identityConfirmed}
                  onChange={(event) => onIdentityConfirmed(event.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
                />
                <span className="text-body-small font-light leading-body text-ink">
                  {step2Copy.verifiedConfirmation(legalName)}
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
            {step2Copy.failedHeading}
          </p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">
            {step2Copy.failureBody}
          </p>
          {failureNotified ? null : (
            <p className="mt-2 text-body-small font-light leading-body text-ink">{step2Copy.failureFallback}</p>
          )}
          <a
            href={SUPPORT_HREF}
            className="label-action mt-4 inline-flex min-h-11 items-center text-status-pending transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            {step2Copy.supportAction}
          </a>
        </div>
      ) : null}

      {handoff ? (
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
          <p className="text-body font-medium text-heading">{step2Copy.handoffHeading}</p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">{step2Copy.handoffBody}</p>
          {verificationSessionId !== null ? (
            <p className="mt-3 font-mono text-micro text-muted-foreground">
              {step2Copy.handoffSession(verificationSessionId)}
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
              {step2Copy.handoffAction} ↗
            </a>
          </div>
        </div>
      ) : null}

      {!verified && !failed && !handoff && pending ? (
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
          <p className="text-body font-medium text-heading">{step2Copy.pendingHeading}</p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">{step2Copy.pendingBody}</p>
        </div>
      ) : null}

      {!verified && !failed && !handoff && !pending ? (
        <div className="rounded-lg border border-border bg-raised p-5 text-left">
          <p className="text-body font-medium text-heading">{step2Copy.readyHeading}</p>
          <p className="mt-2 text-body-small font-light leading-body text-ink">{step2Copy.readyBody}</p>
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
        {step2Copy.privacy}
      </p>
    </section>
  )
}
