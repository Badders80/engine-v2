'use client'

import Link from 'next/link'
import { useEffect, type ReactNode } from 'react'

import type { DslStatus } from '../lib/listings'
import StatusBadge from './StatusBadge'

export type HorseOfferSummary = {
  status: DslStatus
  price: string | null
  priceUnit: string | null
  priceBasis: string | null
  investorReturn: string | null
  ctaLabel: string
  ctaHref: string
}

function StableAccessIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0 text-muted-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M5 10v8M9 10v8M15 10v8M19 10v8M2 18h20M12 3l9 7H3l9-7z" />
    </svg>
  )
}

function RealtimeUpdatesIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-4 shrink-0 text-muted-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h4l2.5-6 4 12 2.5-6H21" />
    </svg>
  )
}

export function HorseOfferRail({
  offer,
  buyFlow,
}: {
  offer: HorseOfferSummary
  buyFlow?: ReactNode
}) {
  const comingSoon = offer.status === 'coming_soon'
  return (
    <aside
      id="offer"
      className="rounded-lg border border-border bg-surface p-6 shadow-panel md:p-7 lg:sticky lg:top-28 lg:w-[300px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="label-eyebrow text-muted-foreground">Digital syndication</p>
        <StatusBadge status={offer.status} />
      </div>

      <h2 className="mt-4 text-2xl font-light leading-heading tracking-tight text-heading">
        {comingSoon ? 'Coming soon' : offer.price ? 'Own The Experience' : 'Campaign completed'}
      </h2>

      <div className="mt-7 space-y-6">
        {comingSoon ? (
          <div className="space-y-6" aria-label="Pricing and return to be announced">
            <div>
              <p className="label-spec text-spot-mint">Price</p>
              <p
                aria-hidden="true"
                className="mt-1 select-none font-mono text-section-heading font-light leading-none tracking-tight text-heading blur-sm"
              >
                $••
              </p>
              <p className="mt-1.5 text-body-small font-light text-muted-foreground">per month</p>
              <p className="mt-1.5 text-body-small font-light text-muted-foreground">per 1.0%</p>
            </div>
            <div>
              <p className="label-spec text-spot-mint">Return</p>
              <p
                aria-hidden="true"
                className="mt-1 select-none font-mono text-section-heading font-light leading-none tracking-tight text-heading blur-sm"
              >
                ••%
              </p>
            </div>
            <p className="sr-only">
              Pricing and return will be announced when the offer opens.
            </p>
          </div>
        ) : offer.price ? (
          <div>
            <p className="label-spec text-spot-mint">Price</p>
            <p className="mt-1 font-mono text-section-heading font-light leading-none tracking-tight text-heading">
              {offer.price}
              <span className="ml-2 text-body-small font-light text-muted-foreground">
                {offer.priceUnit}
              </span>
            </p>
            <p className="mt-1.5 text-body-small font-light text-muted-foreground">
              {offer.priceBasis}
            </p>
          </div>
        ) : (
          <div className="rounded-md border border-border bg-canvas p-4">
            <p className="text-body-small font-medium text-heading">Historical completed record</p>
            <p className="mt-1.5 text-body-small font-light leading-body text-muted-foreground">
              This campaign has concluded. No ownership stake is available.
            </p>
          </div>
        )}

        {!comingSoon && offer.price && offer.investorReturn ? (
          <div>
            <p className="label-spec text-spot-mint">Return</p>
            <p className="mt-1 font-mono text-section-heading font-light leading-none tracking-tight text-heading">
              {offer.investorReturn}
            </p>
            <p className="mt-1.5 text-body-small font-light text-muted-foreground">
              return on stake won*
            </p>
          </div>
        ) : null}
      </div>

      {!comingSoon && offer.price ? <ul className="mt-7 space-y-5">
        <li className="flex items-start gap-3">
          <span className="mt-1">
            <StableAccessIcon />
          </span>
          <div>
            <p className="text-body-small font-medium text-heading">Stable Access</p>
            <p className="mt-1 text-body-small font-light leading-body text-muted-foreground">
              Quarterly visits to the training facility and trackside privileges.
            </p>
          </div>
        </li>
        <li className="flex items-start gap-3">
          <span className="mt-1">
            <RealtimeUpdatesIcon />
          </span>
          <div>
            <p className="text-body-small font-medium text-heading">Real-time Updates</p>
            <p className="mt-1 text-body-small font-light leading-body text-muted-foreground">
              Weekly audio and video reports from trainer Stephen Gray.
            </p>
          </div>
        </li>
      </ul> : comingSoon ? (
        <p className="mt-7 rounded-md border border-border bg-canvas p-4 text-body-small font-light leading-body text-muted-foreground">
          This horse is on the stable list ahead of the offer. Leave your email and we will send
          the campaign details when they open.
        </p>
      ) : null}

      {buyFlow ? (
        <div className="mt-7">{buyFlow}</div>
      ) : (
        <Link
          href={offer.ctaHref}
          className="label-action mt-7 flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-heading px-6 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
        >
          {offer.ctaLabel}
          <span aria-hidden="true">→</span>
        </Link>
      )}

      {offer.price ? (
        <p className="mt-5 text-center text-micro leading-body text-muted-foreground">
          * For full investment details, see the Product Disclosure Statement and Syndicate Agreement.
        </p>
      ) : null}
    </aside>
  )
}

export function HorseMobileBar({
  offer,
  buyFlow,
}: {
  offer: HorseOfferSummary
  buyFlow?: ReactNode
}) {
  useEffect(() => {
    document.body.classList.add('has-horse-conversion-bar')
    return () => document.body.classList.remove('has-horse-conversion-bar')
  }, [])

  return (
    <aside
      aria-label="Ownership action"
      className="fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-canvas/95 px-4 pt-3 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-body font-medium text-heading">
            {offer.status === 'coming_soon'
              ? 'Coming soon'
              : offer.price ?? 'Completed record'}
          </p>
          <p className="label-spec truncate text-muted-foreground">
            {offer.status === 'coming_soon'
              ? 'Pricing to be announced'
              : offer.price
                ? `${offer.priceUnit} ${offer.priceBasis}`
                : 'No ownership stake available'}
          </p>
        </div>
        {buyFlow ?? (
          <Link
            href={offer.ctaHref}
            className="label-action flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-pill bg-heading px-5 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            {offer.ctaLabel}
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </aside>
  )
}
