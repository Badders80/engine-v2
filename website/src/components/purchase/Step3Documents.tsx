'use client'

import React, { useEffect, useId, useRef, useState } from 'react'

import { step3Copy } from '../../content/purchase'
import {
  formatMoney,
  formatStake,
  formatWholePercent,
  type PurchasePreview,
  type StakeQuote,
} from '../../lib/purchasePreview'
import { LegalMarkdown } from './legalMarkdown'

export type Step3DocumentsProps = {
  horse: {
    legalName: string
    barnName: string
    trainer: string
    microchip: string | null
    lifeNumber: string | null
  }
  offer: PurchasePreview['offer']
  quote: StakeQuote
  remainingLeaseMonths: number | null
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
  onDocumentOpenChange?: (open: boolean) => void
  legalName: string
}

function requiredAssetValue(value: string | null, label: string): string {
  const normalised = value?.trim()
  if (normalised) return `${label} ${normalised}`
  if (process.env.NODE_ENV === 'development') {
    throw new Error(step3Copy.missingRequiredData(label))
  }
  return step3Copy.unavailable(label)
}

const CHECKBOX_CLASS =
  'mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge'

export function LegalReader({
  markdown,
  hash,
  label,
  read,
  onRead,
  scrollRootRef,
}: {
  markdown: string
  hash: string
  label: string
  read: boolean
  onRead: (value: boolean) => void
  scrollRootRef?: React.RefObject<HTMLDivElement | null>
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
    const scroller = scrollRootRef?.current ?? containerRef.current
    if (scroller !== null) scroller.scrollTop = 0
  }, [hash, onRead, scrollRootRef])

  useEffect(() => {
    const candidate = scrollRootRef?.current ?? containerRef.current
    if (candidate === null) return
    const scroller: HTMLDivElement = candidate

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
  }, [markdown, onRead, scrollRootRef])

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label={`${label} document`}
      aria-describedby={statusId}
      className="legal-doc rounded-sm border border-legal-border bg-legal-surface p-5 text-legal-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
    >
      <div className="border-b border-legal-border pb-3">
        <p className="text-body font-medium text-legal-ink">{label}</p>
        <p className="mt-1 font-mono text-micro break-all text-legal-ink">SHA-256: {hash}</p>
      </div>
      <LegalMarkdown markdown={markdown} />
      <div className="sticky bottom-0 mt-5 flex min-h-11 items-center justify-between gap-3 border-t border-legal-border bg-legal-surface-alt px-3 py-2">
        <span className="label-eyebrow text-legal-ink">
          {reachedEnd ? step3Copy.documentComplete : step3Copy.scrollToRead}
        </span>
        <span aria-hidden="true" className="label-eyebrow text-legal-ink">
          {reachedEnd ? step3Copy.endReached : step3Copy.continueToEnd}
        </span>
      </div>
      <div data-testid="legal-read-end" aria-hidden="true" className="h-0 w-full" />
      <p id={statusId} role="status" className="sr-only">
        {reachedEnd ? step3Copy.reachedEndStatus : step3Copy.scrollHelp}
      </p>
    </div>
  )
}

/**
 * Step 3 — the Investor Pack.
 *
 * The list owns the pane. Opening a document replaces that list with one
 * panel-owned scroller containing the paper, declarations and acceptance.
 */
export function Step3Documents({
  horse,
  offer,
  quote,
  remainingLeaseMonths,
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
  onDocumentOpenChange,
  legalName,
}: Step3DocumentsProps) {
  const [openDocument, setOpenDocument] = useState<'pds' | 'sa' | null>(null)
  const [pdsShimmer, setPdsShimmer] = useState(true)
  const [saShimmer, setSaShimmer] = useState(false)
  const previousSaLocked = useRef(true)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const saLocked = !(pdsRead && pdsAccepted)
  const documentOpen = openDocument !== null
  const pdsComplete = pdsRead && pdsAccepted
  const saComplete =
    saRead &&
    saAccepted &&
    declarations.length > 0 &&
    declarations.every((declaration) => declarationsAccepted.includes(declaration))

  useEffect(() => {
    const timer = window.setTimeout(() => setPdsShimmer(false), 2100)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (previousSaLocked.current && !saLocked) {
      setSaShimmer(true)
      const timer = window.setTimeout(() => setSaShimmer(false), 2100)
      previousSaLocked.current = false
      return () => window.clearTimeout(timer)
    }
    previousSaLocked.current = saLocked
  }, [saLocked])

  useEffect(() => {
    onDocumentOpenChange?.(documentOpen)
  }, [documentOpen, onDocumentOpenChange])

  useEffect(() => {
    if (openDocument === 'sa' && saComplete) setOpenDocument(null)
  }, [openDocument, saComplete])

  function acceptPds(value: boolean) {
    onPdsAccepted(value)
    if (value && pdsRead) setOpenDocument('sa')
    if (!value) setOpenDocument(null)
  }

  function toggleDocument(document: 'pds' | 'sa') {
    if (document === 'sa' && saLocked) return
    setOpenDocument((current) => (current === document ? null : document))
  }

  function reviewLabel(complete: boolean, locked: boolean) {
    if (complete) return step3Copy.complete
    if (locked) return step3Copy.locked
    return step3Copy.review
  }

  function reviewClass(complete: boolean, locked: boolean, shimmer: boolean) {
    if (complete) return 'label-action text-status-active'
    if (locked) return 'label-action text-muted-foreground'
    return `label-action text-gold ${shimmer ? 'document-review-shimmer' : ''}`
  }

  return (
    <section
      className={`flex ${documentOpen ? 'min-h-0 flex-1' : 'min-h-full'} flex-col gap-4 ${documentOpen ? 'w-full max-w-none' : 'mx-auto w-full max-w-[416px]'}`}
      aria-labelledby="investor-pack-heading"
    >
      {!documentOpen ? (
        <>
          <div>
            <h2 id="investor-pack-heading" className="text-card-heading font-light leading-heading text-heading">
              {step3Copy.heading}
            </h2>
            <p className="mt-2 text-body-small font-light leading-body text-ink">
              {step3Copy.introduction}
            </p>
          </div>

          <p className="text-micro font-light leading-body text-muted-foreground">
            {step3Copy.legalNameLine(legalName)}
          </p>

          <div className="rounded-lg border border-border bg-raised p-5">
            <p className="label-eyebrow text-muted-foreground">{step3Copy.termSheetHeading}</p>
            <p className="mt-2 text-body font-medium text-heading">{horse.legalName}</p>
            <p className="mt-1 text-micro font-light leading-body text-muted-foreground">
              {[
                requiredAssetValue(horse.microchip, 'Microchip'),
                requiredAssetValue(horse.lifeNumber, 'Life number'),
                requiredAssetValue(horse.trainer, 'Trainer'),
              ].join(' · ')}
            </p>

            <p className="mt-4 label-action text-heading">{step3Copy.commercialsHeading}</p>
            <ul className="mt-2 space-y-1.5 text-body-small font-light leading-body text-ink">
              <li>{step3Copy.stakeLine(formatStake(quote.stake), formatStake(offer.syndicateSize))}</li>
              <li>{step3Copy.initialPaymentLine(formatMoney(quote.initialNzd))}</li>
              <li>{step3Copy.monthlyFeeLine(formatMoney(quote.monthlyNzd))}</li>
              <li>{step3Copy.leaseExpiryLine(offer.campaignEnd, remainingLeaseMonths)}</li>
              <li>{step3Copy.investorReturnLine(formatWholePercent(offer.investorSplit))}</li>
            </ul>

            <p className="mt-4 label-action text-heading">{step3Copy.howItWorksHeading}</p>
            <p className="mt-2 text-body-small font-light leading-body text-ink">
              {step3Copy.howItWorksBody(offer.distributionSchedule)}
            </p>
            <p className="mt-3 text-micro font-light leading-body text-muted-foreground">
              {step3Copy.legalBoundary}
            </p>
          </div>

          <div className="flex flex-col border-t border-border">
            <div className="border-b border-border">
              <button
                type="button"
                onClick={() => toggleDocument('pds')}
                aria-expanded={false}
                aria-controls="pds-panel"
                className="group flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left transition-[background-color,scale] duration-hover ease-enter hover:bg-raised active:scale-press focus-visible:bg-raised focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
              >
                <span>
                  <span className="block text-body font-medium text-heading group-hover:text-hover">
                    {step3Copy.productDisclosureStatement}
                  </span>
                  <span className="mt-1 block">
                    <span className="label-spec text-muted-foreground">{step3Copy.version(pack.version)}</span>
                    <span className="text-micro font-light leading-body text-muted-foreground">
                      {' · '}
                      <span>{pdsComplete ? step3Copy.accepted : step3Copy.readToAccept}</span>
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span className={reviewClass(pdsComplete, false, pdsShimmer)}>
                    {reviewLabel(pdsComplete, false)}
                  </span>
                  <span aria-hidden="true" className="text-body-small text-muted-foreground transition-transform duration-hover group-hover:translate-x-0.5">
                    →
                  </span>
                </span>
              </button>
            </div>

            <div className="border-b border-border">
              <button
                type="button"
                onClick={() => toggleDocument('sa')}
                disabled={saLocked}
                aria-expanded={false}
                aria-controls="sa-panel"
                className={`group flex min-h-12 w-full items-center justify-between gap-4 py-3 text-left transition-[background-color,scale] duration-hover ease-enter active:scale-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45 disabled:scale-100 ${
                  saLocked ? '' : 'hover:bg-raised focus-visible:bg-raised'
                }`}
              >
                <span>
                  <span className={`block text-body font-medium text-heading ${saLocked ? '' : 'group-hover:text-hover'}`}>
                    {step3Copy.syndicateAgreement}
                  </span>
                  <span className="mt-1 block">
                    <span className="label-spec text-muted-foreground">{step3Copy.version(pack.version)}</span>
                    <span className="text-micro font-light leading-body text-muted-foreground">
                      {' · '}
                      <span>
                        {saComplete
                          ? step3Copy.accepted
                          : saLocked
                            ? step3Copy.lockedUntilPdsAccepted
                            : step3Copy.readToAccept}
                      </span>
                    </span>
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span className={reviewClass(saComplete, saLocked, saShimmer)}>
                    {reviewLabel(saComplete, saLocked)}
                  </span>
                  {saLocked ? null : (
                    <span aria-hidden="true" className="text-body-small text-muted-foreground transition-transform duration-hover group-hover:translate-x-0.5">
                      →
                    </span>
                  )}
                </span>
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col" data-purchase-document-open="true">
          <div className="flex min-h-12 shrink-0 items-center justify-between gap-4 border-b border-border">
            <span className="text-body font-medium text-heading">
              {openDocument === 'pds'
                ? step3Copy.productDisclosureStatement
                : step3Copy.syndicateAgreement}
            </span>
            <button
              type="button"
              onClick={() => setOpenDocument(null)}
              className="label-action min-h-11 text-gold transition-colors duration-hover hover:text-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              {step3Copy.close}
            </button>
          </div>

          <div
            ref={scrollerRef}
            data-testid="legal-panel-scroller"
            tabIndex={0}
            role="region"
            aria-label={`${openDocument === 'pds' ? step3Copy.productDisclosureStatement : step3Copy.syndicateAgreement} document and acceptance`}
            className="min-h-0 flex-1 overflow-y-auto px-1 pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            <LegalReader
              markdown={openDocument === 'pds' ? pack.pds.markdown : pack.sa.markdown}
              hash={openDocument === 'pds' ? pack.pds.hash : pack.sa.hash}
              label={
                openDocument === 'pds'
                  ? step3Copy.productDisclosureStatement
                  : step3Copy.syndicateAgreement
              }
              read={openDocument === 'pds' ? pdsRead : saRead}
              onRead={openDocument === 'pds' ? onPdsRead : onSaRead}
              scrollRootRef={scrollerRef}
            />

            {openDocument === 'sa' ? (
              <div className="mt-4 rounded-md border border-border bg-raised p-4">
                <p className="label-eyebrow text-muted-foreground">{step3Copy.declarationsHeading}</p>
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
                      <span className="text-body-small font-light leading-body text-ink">
                        {declaration}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ) : null}

            <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={openDocument === 'pds' ? pdsAccepted : saAccepted}
                disabled={openDocument === 'pds' ? !pdsRead : !saRead}
                onChange={(event) =>
                  openDocument === 'pds' ? acceptPds(event.target.checked) : onSaAccepted(event.target.checked)
                }
                aria-describedby={`${openDocument}-read-state`}
                className={CHECKBOX_CLASS}
              />
              <span className="text-body-small font-light leading-body text-ink">
                {openDocument === 'pds'
                  ? step3Copy.acceptPds(legalName)
                  : step3Copy.acceptSa(legalName)}
              </span>
            </label>
            <p id={`${openDocument}-read-state`} className="sr-only">
              {(openDocument === 'pds' ? pdsRead : saRead)
                ? step3Copy.reachedEndStatus
                : step3Copy.scrollHelp}
            </p>
          </div>
        </div>
      )}
    </section>
  )
}
