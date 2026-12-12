import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import {
  HorseMobileBar,
  HorseOfferRail,
  type HorseOfferSummary,
} from '../../../components/HorseConversion'
import { HorseDetailsTabs, type HorseDetailsData } from '../../../components/HorseDetailsTabs'
import { HorseGallery } from '../../../components/HorseGallery'
import { PageSection, PageShell } from '../../../components/PagePrimitives'
import {
  PurchaseModalHost,
  PurchaseModalTrigger,
  type PurchaseModalEntry,
} from '../../../components/purchase/PurchaseModalTrigger'
import { authOverlayPath } from '../../../lib/authOverlay'
import {
  canRenderBuyNow,
  requireInvestorSplit,
  WEBSITE_BUY_ENABLED_ENV,
} from '../../../lib/engineClient'
import { getListingsBySlug, sortForMarketplace, type Listing } from '../../../lib/listings'
import { ctaLabelForStatus } from '../../../lib/horseCta'
import { readAccountProfile } from '../../../lib/mystable'
import {
  formatMoney,
  formatPercent,
  formatStake,
  formatWholePercent,
  purchasePreviewForListing,
  viewFromSearch,
} from '../../../lib/purchasePreview'
import {
  formatFullDate,
  formatHorseName,
  formatMonthYear,
  formatThoroughbredAge,
  splitParagraphs,
} from '../../../lib/marketplace'
import {
  galleryImageUrls,
  heroImageUrl,
  OG_IMAGE,
  R2_PUBLIC_URL_ENV,
  SITE_URL,
} from '../../../lib/site'
import { viewForStatus } from '../../../lib/status'
import { createSupabaseServerClient } from '../../../utils/supabase/server'

/**
 * The horse page.
 *
 * One URL per horse (`PLAN.md:297`), one semantic `h1` carrying the horse's
 * legal name, and `force-dynamic` so CI builds without database env vars while
 * runtime requests render live published DSL data on first response.
 */
export const dynamic = 'force-dynamic'

const readListings = cache(async (slug: string): Promise<Listing[]> => getListingsBySlug(slug))

function describe(listing: Listing): string {
  const { horse } = listing
  const { label } = viewForStatus(listing.status)
  const endDisplay = formatMonthYear(listing.endDate)
  const startDisplay = formatMonthYear(listing.termStart)
  const details = [label]

  if (listing.listedStake !== null && listing.minStake !== null) {
    details.push(
      `listed stake ${formatStake(listing.listedStake)}`,
      `minimum ${formatStake(listing.minStake)}`,
    )
  }
  if (endDisplay !== null) {
    details.push(
      startDisplay
        ? `term from ${startDisplay} to ${endDisplay}`
        : `campaign through ${endDisplay}`,
    )
  } else if (listing.status === 'completed') {
    details.push('historical completed record')
  }

  return `${horse.legalName} — ${details.join(', ')} on the Evolution Stables marketplace.`
}

function buildOfferSummary(listing: Listing, signedIn: boolean): HorseOfferSummary {
  const splitDisplay =
    listing.investorSplit !== null
      ? formatWholePercent(requireInvestorSplit(listing.investorSplit))
      : null

  const retailPerPercent = listing.retailMonthlyPerPercent
  const priced = retailPerPercent !== null
  return {
    status: listing.status,
    horseName: listing.horse.legalName,
    trainerName: listing.trainer?.displayName ?? listing.trainer?.company ?? null,
    price: retailPerPercent !== null ? formatMoney(retailPerPercent) : null,
    priceUnit: priced ? 'per month' : null,
    priceBasis: priced ? `per ${formatPercent(1)}` : null,
    investorReturn: splitDisplay,
    campaignTerm: formatMonthYear(listing.endDate),
    ctaLabel: ctaLabelForStatus(listing.status, listing.stakeRemaining),
    ctaHref:
      listing.status === 'completed'
        ? '/marketplace'
        : listing.status === 'coming_soon'
          ? `mailto:support@evolutionstables.nz?subject=${encodeURIComponent(`Keep me posted about ${listing.horse.legalName}`)}`
          : signedIn
            ? `/marketplace/${listing.horse.slug}/invest?view=terms`
            : authOverlayPath(`/marketplace/${listing.horse.slug}`, 'signin'),
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const listings = await readListings(slug)
  const first = listings.at(0)

  if (!first) {
    return { title: 'Not found — Evolution Stables', robots: { index: false } }
  }

  const title = `${first.horse.legalName} — Evolution Stables`
  const description = describe(first)

  return {
    title,
    description,
    alternates: { canonical: `/marketplace/${first.horse.slug}` },
    openGraph: {
      type: 'website',
      url: `/marketplace/${first.horse.slug}`,
      siteName: 'Evolution Stables',
      title,
      description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: first.horse.legalName }],
    },
  }
}

function renderPurchaseControl(listing: Listing, signedIn: boolean, compact = false) {
  const buyEnabled = canRenderBuyNow(
    listing.status,
    process.env[WEBSITE_BUY_ENABLED_ENV],
    listing.stakeRemaining,
  )
  // A listing without a published investor split cannot seed a live journey.
  if (!buyEnabled || listing.investorSplit === null) return null

  return (
    <PurchaseModalTrigger
      listingId={listing.id}
      label="Become an Owner"
      mobileHref={`/marketplace/${listing.horse.slug}/invest?view=terms`}
      signedIn={signedIn}
      className={
        compact
          ? 'label-action flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-pill bg-heading px-5 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge'
          : 'label-action flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-heading px-6 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge'
      }
    />
  )
}

export default async function HorsePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ buy?: string; view?: string; stake?: string; session_id?: string }>
}) {
  const { slug } = await params
  const search = await searchParams
  // The journey opens on the step, stake and session the URL carries.
  const initialView = viewFromSearch(search.view)
  const requestedStake = Number(search.stake)
  const initialStake =
    Number.isFinite(requestedStake) && requestedStake > 0 ? requestedStake : undefined
  const initialSessionId = search.session_id
  const listings = sortForMarketplace(await readListings(slug))
  const primary = listings.at(0)

  if (!primary) notFound()

  const { horse } = primary
  const r2PublicUrl = process.env[R2_PUBLIC_URL_ENV]
  const hero = heroImageUrl(horse.slug, horse.imageCount, r2PublicUrl, horse.imageOrder)
  const galleryTail = galleryImageUrls(horse.slug, horse.imageCount, r2PublicUrl, horse.imageOrder)
  const allImages = hero ? [hero, ...galleryTail] : galleryTail

  const age = formatThoroughbredAge(horse.foalingDate)
  const foaled = formatFullDate(horse.foalingDate)

  const facts = [
    { label: 'Age', value: age ?? '—' },
    { label: 'Sex', value: horse.sex ?? '—' },
    { label: 'Colour', value: horse.colour ?? '—' },
    { label: 'Sire', value: formatHorseName(horse.sireName).display },
    { label: 'Dam', value: formatHorseName(horse.damName).display },
  ] as const

  const storyParagraphs = splitParagraphs(primary.narrative.aboutHorse ?? horse.aboutHorse)
  const overviewParagraphs = splitParagraphs(
    primary.narrative.racingOutlook ?? horse.racingOutlookAndPedigree,
  )
  const raceExpectationParagraphs = splitParagraphs(
    primary.narrative.raceExpectation ?? horse.raceExpectation,
  )

  const details: HorseDetailsData = {
    legalName: horse.legalName,
    sireName: horse.sireName,
    damName: horse.damName,
    sex: horse.sex,
    colour: horse.colour,
    age,
    foaled,
    breeder: horse.breeder,
    pedigree: horse.pedigree,
    overviewParagraphs,
    raceRecord: horse.raceRecord,
    raceExpectationParagraphs,
    trainer: primary.trainer,
  }

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  const signedIn = Boolean(user)
  const account = signedIn ? await readAccountProfile({ client: supabase }) : null
  const accountSummary = account
    ? {
        id: account.id,
        firstName: account.firstName,
        lastName: account.lastName,
        fullName: account.fullName,
        legalNameConfirmedAt: account.legalNameConfirmedAt,
        kycVerifiedName: account.kycVerifiedName,
        kycFailureNotifiedAt: account.kycFailureNotifiedAt,
        kycStatus: account.kycStatus,
      }
    : null

  const railEntries = listings.map((listing) => ({
    id: listing.id,
    offer: buildOfferSummary(listing, signedIn),
    buyFlow: renderPurchaseControl(listing, signedIn),
  }))

  const primaryOffer = railEntries[0]?.offer ?? buildOfferSummary(primary, signedIn)
  const buyableListings = listings.filter(
    (listing) =>
      canRenderBuyNow(
        listing.status,
        process.env[WEBSITE_BUY_ENABLED_ENV],
        listing.stakeRemaining,
      ) && listing.investorSplit !== null,
  )
  const modalEntries: PurchaseModalEntry[] = buyableListings.map((listing) => ({
    listingId: listing.id,
    preview: purchasePreviewForListing(listing),
    heroUrl: heroImageUrl(
      listing.horse.slug,
      listing.horse.imageCount,
      r2PublicUrl,
      listing.horse.imageOrder,
    ),
  }))
  const initialOpen = signedIn && search.buy === '1' && modalEntries.length > 0
  const mobileBuyFlow = renderPurchaseControl(primary, signedIn, true)

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: horse.legalName,
    description: describe(primary),
    url: `${SITE_URL}/marketplace/${horse.slug}`,
    ...(hero ? { image: [hero] } : {}),
    additionalProperty: [
      { '@type': 'PropertyValue', name: 'Status', value: viewForStatus(primary.status).label },
    ],
  }

  const factsStrip = (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-md border border-border bg-surface px-5 py-4 sm:grid-cols-3 lg:grid-cols-[auto_auto_auto_minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-8">
      {facts.map((fact) => (
        <div key={fact.label} className="min-w-0">
          <dt className="label-eyebrow text-muted-foreground">{fact.label}</dt>
          <dd className="mt-1.5 text-body-small font-light text-heading">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )

  return (
    <>
      <div id="horse-page-content">
      <PageShell className="pb-28 lg:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <PageSection className="pt-28 pb-32 md:pt-32">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav
              aria-label="Breadcrumb"
              className="label-eyebrow flex flex-wrap items-center gap-2 text-muted-foreground"
            >
              <Link
                href="/marketplace"
                className="inline-flex min-h-11 items-center text-muted-foreground transition-colors duration-hover hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
              >
                Marketplace
              </Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="text-heading">
                {horse.legalName}
              </span>
            </nav>

            <Link
              href="/marketplace"
              className="label-action inline-flex min-h-11 items-center gap-1.5 text-muted-foreground transition-colors duration-hover hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
            >
              <span aria-hidden="true">←</span> Back to Marketplace
            </Link>
          </div>

          <div
            className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-12"
            data-reveal
            data-reveal-mode="fade"
          >
            <div className="min-w-0 space-y-12">
              <HorseGallery
                images={allImages}
                horseName={horse.legalName}
                factsSlot={factsStrip}
              />

              <section aria-labelledby="horse-story-heading">
                <p className="label-eyebrow text-muted-foreground">The story</p>
                <h1
                  id="horse-story-heading"
                  className="mt-3 text-section-heading font-light leading-display tracking-display text-heading"
                >
                  {horse.legalName}
                </h1>
                {storyParagraphs.length > 0 ? (
                  <div className="mt-6 max-w-2xl space-y-4 text-body-small font-light leading-body text-ink">
                    {storyParagraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                ) : (
                  <p className="mt-6 max-w-2xl text-body-small font-light leading-body text-muted-foreground">
                    Campaign story notes will appear here once published.
                  </p>
                )}
              </section>

              <section aria-label="Campaign details">
                <HorseDetailsTabs details={details} />
              </section>
            </div>

            <div className="space-y-6 lg:sticky lg:top-28">
              {railEntries.map((entry) => (
                <HorseOfferRail key={entry.id} offer={entry.offer} buyFlow={entry.buyFlow} />
              ))}
            </div>
          </div>
        </PageSection>
      </PageShell>

      <HorseMobileBar offer={primaryOffer} buyFlow={mobileBuyFlow} />
      </div>

      <PurchaseModalHost
        entries={modalEntries}
        signedIn={signedIn}
        accountSummary={accountSummary}
        initialOpen={initialOpen}
        initialListingId={modalEntries[0]?.listingId ?? primary.id}
        initialView={initialView}
        initialStake={initialStake}
        initialSessionId={initialSessionId}
      />
    </>
  )
}
