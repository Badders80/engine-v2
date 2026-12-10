'use client'

import React, { useEffect, useId, useRef, useState } from 'react'

import { LegalMarkdown } from './legalMarkdown'

export type Step3DocumentsProps = {
  horse: {
    legalName: string
    barnName: string
    trainer: string
  }
  campaignEnd: string
  investorSplit: number
  pack: {
    version: string
    pds: { markdown: string; hash: string }
    sa: { markdown: string; hash: string }
  }
  declarations: readonly string[]
  pdsRead: boolean
  pdsAccepted: boolean
  saRead: boolean
  saAccepted: boolean
  declarationsAccepted: readonly string[]
  onPdsRead: (value: boolean) => void
  onPdsAccepted: (value: boolean) => void
  onSaRead: (value: boolean) => void
  onSaAccepted: (value: boolean) => void
  onToggleDeclaration: (declaration: string) => void
  legalName: string
}

const CHECKBOX_CLASS =
  'mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge'

export function LegalReader({
  markdown,
  hash,
  label,
  read,
  onRead,
}: {
  markdown: string
  hash: string
  label: string
  read: boolean
  onRead: (value: boolean) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const previousHashRef = useRef(hash)
  const [reachedEnd, setReachedEnd] = useState(read)
  const statusId = useId()

  useEffect(() => {
    if (previousHashRef.current === hash) return
    previousHashRef.current = hash
    setReachedEnd(false)
    onRead(false)
  }, [hash, onRead])

  useEffect(() => {
    const element = containerRef.current
    if (element === null) return
    const scroller: HTMLDivElement = element

    function unlock() {
      setReachedEnd(true)
      onRead(true)
    }

    function measureFallback() {
      if (scroller.scrollHeight <= scroller.clientHeight + 1) unlock()
      if (scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 1) unlock()
    }

    if (typeof IntersectionObserver === 'undefined') {
      measureFallback()
      scroller.addEventListener('scroll', measureFallback, { passive: true })
      return () => scroller.removeEventListener('scroll', measureFallback)
    }

    const sentinel = scroller.querySelector('[data-testid="legal-read-end"]')
    if (sentinel === null) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) unlock()
      },
      { root: scroller, threshold: 0 },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [markdown, onRead])

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label={`${label} document`}
      aria-describedby={statusId}
      className="legal-doc mt-3 min-h-[22rem] max-h-[55dvh] flex-1 overflow-y-auto rounded-sm border border-legal-border bg-legal-surface p-5 text-legal-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
    >
      <div className="border-b border-legal-border pb-3">
        <p className="text-body font-medium text-legal-ink">{label}</p>
        <p className="mt-1 font-mono text-micro break-all text-legal-ink">SHA-256: {hash}</p>
      </div>
      <LegalMarkdown markdown={markdown} />
      <div className="sticky bottom-0 mt-5 flex min-h-11 items-center justify-between gap-3 border-t border-legal-border bg-legal-surface-alt px-3 py-2">
        <span className="label-eyebrow text-legal-ink">
          {reachedEnd ? 'Document complete' : 'Scroll to read'}
        </span>
        <span aria-hidden="true" className="label-eyebrow text-legal-ink">
          {reachedEnd ? 'End reached' : 'Continue to the end'}
        </span>
      </div>
      <div data-testid="legal-read-end" aria-hidden="true" className="h-0 w-full" />
      <p id={statusId} role="status" className="sr-only">
        {reachedEnd
          ? 'You have reached the end of this document.'
          : 'Scroll to the end of this document to enable acceptance.'}
      </p>
    </div>
  )
}

/**
 * Step 3 — the Investor Pack.
 *
 * PDS and SA are native disclosure rows. Only the active panel is mounted, so
 * collapsed document controls can never remain in the keyboard tab order.
 */
export function Step3Documents({
  horse,
  campaignEnd,
  investorSplit,
  pack,
  declarations,
  pdsRead,
  pdsAccepted,
  saRead,
  saAccepted,
  declarationsAccepted,
  onPdsRead,
  onPdsAccepted,
  onSaRead,
  onSaAccepted,
  onToggleDeclaration,
  legalName,
}: Step3DocumentsProps) {
  const [openDocument, setOpenDocument] = useState<'pds' | 'sa' | null>(null)
  const saLocked = !(pdsRead && pdsAccepted)
  const documentOpen = openDocument !== null

  function acceptPds(value: boolean) {
    onPdsAccepted(value)
    if (value && pdsRead) setOpenDocument('sa')
    if (!value) setOpenDocument(null)
  }

  function toggleDocument(document: 'pds' | 'sa') {
    if (document === 'sa' && saLocked) return
    setOpenDocument((current) => (current === document ? null : document))
  }

  return (
    <section
      className={`flex min-h-full flex-col gap-4 ${documentOpen ? 'w-full max-w-none' : 'mx-auto w-full max-w-[360px]'}`}
      aria-labelledby="investor-pack-heading"
    >
      <div>
        <h2 id="investor-pack-heading" className="text-card-heading font-light leading-heading text-heading">
          Review your Investor Pack
        </h2>
        <p className="mt-2 text-body-small font-light leading-body text-ink">
          The legal pack is tied to your selected stake and the published offer. Read both documents,
          accept the declarations, and your acceptance is recorded before payment.
        </p>
      </div>

      <p className="text-micro font-light leading-body text-muted-foreground">
        Legal name from identity · {legalName}
      </p>

      {!documentOpen ? (
        <div className="rounded-lg border border-border bg-raised p-5">
          <p className="label-eyebrow text-muted-foreground">The asset</p>
          <p className="mt-2 text-body font-medium text-heading">{horse.legalName}</p>
          <p className="mt-1 text-micro font-light leading-body text-muted-foreground">
            Barn name {horse.barnName}
            {horse.trainer ? ` · ${horse.trainer}` : ''} · Campaign ends {campaignEnd}
          </p>
          <p className="mt-3 text-body-small font-light leading-body text-ink">
            You are acquiring a {investorSplit}% share of the stakes won from this leasehold interest.
          </p>
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col border-t border-border">
        <div className="border-b border-border">
          <button
            type="button"
            onClick={() => toggleDocument('pds')}
            aria-expanded={openDocument === 'pds'}
            aria-controls="pds-panel"
            className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            <span>
              <span className="block text-body font-medium text-heading">Product Disclosure Statement</span>
              <span className="mt-1 block label-spec text-muted-foreground">
                Version {pack.version} · Read to the end to accept
              </span>
            </span>
            <span className="label-action text-gold">{openDocument === 'pds' ? 'Close' : 'Review'}</span>
          </button>
          {openDocument === 'pds' ? (
            <div id="pds-panel" className="flex min-h-0 flex-1 flex-col pb-4">
              <LegalReader
                markdown={pack.pds.markdown}
                hash={pack.pds.hash}
                label="Product Disclosure Statement"
                read={pdsRead}
                onRead={onPdsRead}
              />
              <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={pdsAccepted}
                  disabled={!pdsRead}
                  onChange={(event) => acceptPds(event.target.checked)}
                  aria-describedby={`pds-read-state`}
                  className={CHECKBOX_CLASS}
                />
                <span className="text-body-small font-light leading-body text-ink">
                  I, {legalName}, agree to be bound by this document.
                </span>
              </label>
              <p id="pds-read-state" className="sr-only">
                {pdsRead
                  ? 'You have reached the end of this document.'
                  : 'Scroll to the end of this document to enable acceptance.'}
              </p>
            </div>
          ) : null}
        </div>

        <div className="border-b border-border">
          <button
            type="button"
            onClick={() => toggleDocument('sa')}
            disabled={saLocked}
            aria-expanded={openDocument === 'sa'}
            aria-controls="sa-panel"
            className="flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>
              <span className="block text-body font-medium text-heading">Syndicate Agreement</span>
              <span className="mt-1 block label-spec text-muted-foreground">
                Version {pack.version}
                {saLocked ? ' · Locked until the PDS is read and accepted' : ' · Read to the end to accept'}
              </span>
            </span>
            <span className="label-action text-gold">{openDocument === 'sa' ? 'Close' : 'Review'}</span>
          </button>
          {openDocument === 'sa' ? (
            <div id="sa-panel" className="flex min-h-0 flex-1 flex-col pb-4">
              <LegalReader
                markdown={pack.sa.markdown}
                hash={pack.sa.hash}
                label="Syndicate Agreement"
                read={saRead}
                onRead={onSaRead}
              />

              <div className="mt-4 rounded-sm border border-legal-border bg-legal-surface-alt p-4">
                <p className="label-eyebrow text-legal-ink">Statutory declarations</p>
                <div className="mt-2 space-y-1">
                  {declarations.map((declaration) => (
                    <label
                      key={declaration}
                      className="flex min-h-11 cursor-pointer items-start gap-3 py-1"
                    >
                      <input
                        type="checkbox"
                        checked={declarationsAccepted.includes(declaration)}
                        disabled={!saRead}
                        onChange={() => onToggleDeclaration(declaration)}
                        className={CHECKBOX_CLASS}
                      />
                      <span className="text-body-small font-light leading-body text-legal-ink">
                        {declaration}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={saAccepted}
                  disabled={!saRead}
                  onChange={(event) => onSaAccepted(event.target.checked)}
                  aria-describedby={`sa-read-state`}
                  className={CHECKBOX_CLASS}
                />
                <span className="text-body-small font-light leading-body text-ink">
                  I, {legalName}, agree to be bound by this document.
                </span>
              </label>
              <p id="sa-read-state" className="sr-only">
                {saRead
                  ? 'You have reached the end of this document.'
                  : 'Scroll to the end of this document to enable acceptance.'}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
