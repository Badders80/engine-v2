'use client'

import React from 'react'

import { step2Copy } from '../../content/purchase'
import { SECONDARY_CLASS, StripeAttribution } from './purchaseUi'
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
  'mailto:info@evolutionstables.nz?subject=Identity%20verification%20support'

function PendingIssueSeal() {
  return (
    <div className="mx-auto mb-6 grid size-16 place-items-center rounded-pill bg-status-pending/15 text-status-pending" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        className="size-8"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4.5" />
        <circle cx="12" cy="16" r="0.6" fill="currentColor" stroke="none" />
      </svg>
    </div>
  )
}

/**
 * Step 2 — the identity gate.
 *
 * Step heading and conversational state copy sit unboxed directly on the sheet
 * surface; the Stripe provider block sits in the raised panel below. All
 * primary actions live in the journey's pinned footer.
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

  const heading = verified
    ? step2Copy.verifiedHeading
    : failed
      ? step2Copy.failedHeading
      : handoff
        ? step2Copy.handoffHeading
        : pending
          ? step2Copy.pendingHeading
          : step2Copy.requiredHeading

  return (
    <section
      className="mx-auto flex min-h-full w-full max-w-[416px] flex-col justify-center gap-6 text-center"
      aria-labelledby="identity-gate-heading"
    >
      <div aria-live={failed ? 'polite' : undefined}>
        {failed ? <PendingIssueSeal /> : null}
        <h2
          id="identity-gate-heading"
          className="mx-auto max-w-xs text-2xl font-light leading-heading text-heading"
        >
          {heading}
        </h2>

        {!verified && !failed && !handoff && !pending ? (
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            {step2Copy.introduction}
          </p>
        ) : null}

        {!verified && !failed && !handoff && pending ? (
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            {step2Copy.pendingBody}
          </p>
        ) : null}

        {handoff ? (
          <>
            <p className="mt-3 text-body-small font-light leading-body text-ink">
              {step2Copy.handoffBody}
            </p>
            {verificationSessionId !== null ? (
              <p className="mt-3 font-mono text-micro text-muted-foreground">
                {step2Copy.handoffSession(verificationSessionId)}
              </p>
            ) : null}
            <p className="mt-2 font-mono text-micro break-all text-muted-foreground">
              {verificationUrl}
            </p>
            <div className="mt-4 flex justify-center">
              <a
                href={verificationUrl ?? '#'}
                target="_blank"
                rel="noreferrer"
                className={SECONDARY_CLASS}
              >
                {step2Copy.handoffAction} ↗
              </a>
            </div>
          </>
        ) : null}

        {verified ? (
          <>
            <p className="mt-2 text-caption font-light leading-body text-muted-foreground">
              {step2Copy.verifiedName(legalName ?? 'Unavailable')}
            </p>
            {legalName === null ? (
              <p className="mt-3 text-body-small font-light leading-body text-ink">
                {step2Copy.missingName}
              </p>
            ) : (
              <>
                <p className="mt-3 text-body-small font-light leading-body text-ink">
                  {step2Copy.verifiedDocumentBody}
                </p>
                <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 text-left">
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
          </>
        ) : null}

        {failed ? (
          <>
            <p className="mx-auto mt-3 max-w-xs text-body-small font-light leading-body text-ink">
              {step2Copy.failureBody}
            </p>
            {failureNotified ? null : (
              <>
                <p className="mx-auto mt-2 max-w-xs text-body-small font-light leading-body text-ink">
                  {step2Copy.failureFallback}
                </p>
                <a
                  href={SUPPORT_HREF}
                  className="label-action mt-4 inline-flex min-h-11 items-center text-status-pending transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
                >
                  {step2Copy.supportAction}
                </a>
              </>
            )}
          </>
        ) : null}
      </div>

      <StripeAttribution
        testId="stripe-identity-attribution"
        heading={step2Copy.providerHeading}
        body={step2Copy.privacy}
      />

      {documentsMessage !== null ? (
        <div
          role="alert"
          className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3 text-left"
        >
          <p className="text-body-small font-medium text-destructive">{documentsMessage}</p>
        </div>
      ) : null}
    </section>
  )
}
