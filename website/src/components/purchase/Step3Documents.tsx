'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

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
  onSelectAllDeclarations: () => void
  legalName: string
}

/**
 * The white legal reader.
 *
 * Reading to the end is what unlocks the acceptance tick for that document —
 * measured here, in the document itself, not in the journey.
 */
function LegalReader({
  markdown,
  hash,
  onRead,
}: {
  markdown: string
  hash: string
  onRead: (value: boolean) => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)

  const measure = useCallback(() => {
    const element = containerRef.current
    if (element === null) return
    if (element.scrollHeight <= element.clientHeight + 4) {
      onRead(true)
      return
    }
    const remaining = element.scrollHeight - element.scrollTop - element.clientHeight
    if (remaining <= 4) onRead(true)
  }, [onRead])

  useEffect(() => {
    const element = containerRef.current
    if (element === null) return
    measure()
    element.addEventListener('scroll', measure, { passive: true })
    return () => element.removeEventListener('scroll', measure)
  }, [markdown, measure])

  return (
    <div
      ref={containerRef}
      className="legal-doc mt-3 max-h-[22rem] overflow-y-auto rounded-sm border border-legal-border bg-legal-surface p-5 text-legal-ink"
    >
      <p className="text-body font-medium">Complete document</p>
      <p className="mt-1 font-mono text-micro break-all">SHA-256: {hash}</p>
      <div className="mt-4 text-body-small whitespace-pre-wrap">{markdown}</div>
    </div>
  )
}

/**
 * Step 3 — the Investor Pack.
 *
 * The Product Disclosure Statement opens first; the Syndicate Agreement stays
 * locked until the PDS has been read to the end and ticked. The collapse is
 * CSS-first (`grid-template-rows` + `duration-collapse`), with no JavaScript
 * measurement.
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
  onSelectAllDeclarations,
  legalName,
}: Step3DocumentsProps) {
  const [openDocument, setOpenDocument] = useState<'pds' | 'sa' | null>('pds')
  const saLocked = !(pdsRead && pdsAccepted)
  const allDeclarationsAccepted =
    declarations.length > 0 && declarationsAccepted.length === declarations.length

  return (
    <section
      className="rounded-lg border border-border bg-surface p-5"
      aria-labelledby="investor-pack-heading"
    >
      <h2 id="investor-pack-heading" className="text-card-heading font-light leading-heading text-heading">
        Review your Investor Pack
      </h2>
      <p className="mt-2 text-body-small font-light leading-body text-ink">
        The legal pack is tied to your selected stake and the published offer. Read both documents,
        accept the declarations, and your acceptance is recorded before payment.
      </p>

      <div className="mt-5 rounded-lg border border-border bg-raised p-5">
        <p className="label-eyebrow text-muted-foreground">The asset</p>
        <p className="mt-2 text-body font-medium text-heading">{horse.legalName}</p>
        <p className="mt-1 label-spec text-muted-foreground">
          Legal name from identity · {legalName}
        </p>
        <p className="mt-1 label-spec text-muted-foreground">
          Barn name {horse.barnName}
          {horse.trainer ? ` · ${horse.trainer}` : ''} · Campaign ends {campaignEnd}
        </p>
        <p className="mt-3 text-body-small font-light leading-body text-ink">
          You are acquiring a {investorSplit}% share of the stakes won from this leasehold interest.
        </p>
      </div>

      <div className="mt-5">
        <div className="border-t border-border py-4 first:border-t-0">
          <button
            type="button"
            onClick={() => setOpenDocument(openDocument === 'pds' ? null : 'pds')}
            aria-expanded={openDocument === 'pds'}
            aria-controls="pds-panel"
            className="flex min-h-11 w-full items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            <span>
              <span className="block text-body font-medium text-heading">
                Product Disclosure Statement
              </span>
              <span className="mt-1 block label-spec text-muted-foreground">
                Version {pack.version} · Read to the end to accept
              </span>
            </span>
            <span className="label-action text-gold">
              {openDocument === 'pds' ? 'Close' : 'Review'}
            </span>
          </button>
          <div
            id="pds-panel"
            role="region"
            aria-hidden={openDocument !== 'pds'}
            className={`grid transition-[grid-template-rows,opacity] duration-collapse ease-enter ${
              openDocument === 'pds' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <LegalReader
                markdown={pack.pds.markdown}
                hash={pack.pds.hash}
                onRead={onPdsRead}
              />
              <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={pdsAccepted}
                  disabled={!pdsRead}
                  onChange={(event) => onPdsAccepted(event.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
                />
                <span className="text-body-small font-light leading-body text-ink">
                  I, {legalName}, have read and accept the Product Disclosure Statement.
                </span>
              </label>
            </div>
          </div>
        </div>

        <div className="border-t border-border py-4 first:border-t-0">
          <button
            type="button"
            onClick={() => setOpenDocument(openDocument === 'sa' ? null : 'sa')}
            disabled={saLocked}
            aria-expanded={openDocument === 'sa'}
            aria-controls="sa-panel"
            className="flex min-h-11 w-full items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>
              <span className="block text-body font-medium text-heading">Syndicate Agreement</span>
              <span className="mt-1 block label-spec text-muted-foreground">
                Version {pack.version}
                {saLocked ? ' · Locked until the PDS is read and accepted' : ' · Read to the end to accept'}
              </span>
            </span>
            <span className="label-action text-gold">
              {openDocument === 'sa' ? 'Close' : 'Review'}
            </span>
          </button>
          <div
            id="sa-panel"
            role="region"
            aria-hidden={openDocument !== 'sa'}
            className={`grid transition-[grid-template-rows,opacity] duration-collapse ease-enter ${
              openDocument === 'sa' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <LegalReader
                markdown={pack.sa.markdown}
                hash={pack.sa.hash}
                onRead={onSaRead}
              />
              <label className="mt-3 flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={saAccepted}
                  disabled={!saRead}
                  onChange={(event) => onSaAccepted(event.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
                />
                <span className="text-body-small font-light leading-body text-ink">
                  I, {legalName}, have read and accept the Syndicate Agreement.
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-border pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-body font-medium text-heading">Statutory declarations</p>
          <div className="flex items-center gap-3">
            <span className="label-spec text-muted-foreground">
              {declarationsAccepted.length} of {declarations.length}
            </span>
            <button
              type="button"
              onClick={onSelectAllDeclarations}
              disabled={allDeclarationsAccepted}
              className="label-action min-h-11 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45"
            >
              Select all
            </button>
          </div>
        </div>
        <div className="mt-3 space-y-1">
          {declarations.map((declaration) => (
            <label
              key={declaration}
              className="flex min-h-11 cursor-pointer items-start gap-3 rounded-sm px-2 py-2"
            >
              <input
                type="checkbox"
                checked={declarationsAccepted.includes(declaration)}
                onChange={() => onToggleDeclaration(declaration)}
                className="mt-0.5 size-5 shrink-0 accent-legal-checkbox focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
              />
              <span className="text-body-small font-light leading-body text-ink">{declaration}</span>
            </label>
          ))}
        </div>
      </div>
    </section>
  )
}
