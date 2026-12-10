import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { PurchaseJourney } from '../../../../components/purchase/PurchaseJourney'
import { getListingsBySlug, sortForMarketplace } from '../../../../lib/listings'
import { readAccountProfile } from '../../../../lib/mystable'
import type { KycStatus } from '../../../../lib/kycStatus'
import {
  MULAN_PURCHASE_PREVIEW,
  purchasePreviewForListing,
  viewFromSearch,
  type PurchasePreview,
} from '../../../../lib/purchasePreview'
import { isPurchaseEnabled } from '../../../../lib/purchaseAvailability'
import { heroImageUrl, R2_PUBLIC_URL_ENV } from '../../../../lib/site'
import { createSupabaseServerClient } from '../../../../utils/supabase/server'

export const dynamic = 'force-dynamic'

type InvestPageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ view?: string; preview?: string; stake?: string; session_id?: string }>
}

const readListings = cache(async (slug: string) => getListingsBySlug(slug))

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  if (!isPurchaseEnabled()) {
    return { title: 'Invest — Evolution Stables', robots: { index: false } }
  }
  const listings = await readListings(slug)
  const first = listings.at(0)
  if (!first) {
    return { title: 'Not found — Evolution Stables', robots: { index: false } }
  }
  return {
    title: `Invest in ${first.horse.legalName} — Evolution Stables`,
    description:
      'Review the stake, legal pack, identity requirement and payment schedule before completing an investment.',
    robots: { index: false },
  }
}

export default async function InvestPage({ params, searchParams }: InvestPageProps) {
  const { slug } = await params
  const search = await searchParams

  // Fail closed before auth and before any purchase surface is mounted.
  if (!isPurchaseEnabled()) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-6 py-24" data-purchase-state="disabled">
        <p className="label-eyebrow text-muted-foreground">Persistent preview</p>
        <h1 className="mt-5 text-section-heading font-light leading-display tracking-display text-heading">
          Buying is not available yet
        </h1>
        <p className="mt-5 max-w-xl text-body-small font-light leading-body text-ink">
          The persistent website is currently limited to public content while hosted payment
          infrastructure is completed.
        </p>
        <Link
          href={`/marketplace/${slug}`}
          className="label-action mt-8 inline-flex min-h-11 w-fit items-center rounded-pill border border-line px-6 text-heading"
        >
          Return to the horse page
        </Link>
      </main>
    )
  }

  // `?preview=1` is the visual-review fixture. Every live path is seeded from
  // the published listing instead.
  const previewMode = search.preview === '1'
  let preview: PurchasePreview
  let heroSlug: string
  let heroImageCount: number
  let heroImageOrder: number[]

  if (previewMode) {
    if (slug !== MULAN_PURCHASE_PREVIEW.horse.slug) notFound()
    preview = MULAN_PURCHASE_PREVIEW
    heroSlug = MULAN_PURCHASE_PREVIEW.horse.slug
    heroImageCount = 3
    heroImageOrder = [1, 2, 3]
  } else {
    const listings = sortForMarketplace(await readListings(slug))
    const primary = listings.at(0)
    // A listing without a published investor split cannot seed a live journey.
    if (!primary || primary.investorSplit === null) notFound()
    preview = purchasePreviewForListing(primary)
    heroSlug = primary.horse.slug
    heroImageCount = primary.horse.imageCount
    heroImageOrder = primary.horse.imageOrder
  }

  const initialView = viewFromSearch(search.view)
  const stake = Number(search.stake)
  const stakeRequested = Number.isFinite(stake) && stake > 0
  const previewStakeIndex =
    previewMode && stakeRequested ? preview.quotes.findIndex((quote) => quote.stake === stake) : -1
  let initialStake: number | undefined
  let initialSelectedIndex: number | undefined
  if (previewMode) {
    initialStake = previewStakeIndex >= 0 ? stake : undefined
    initialSelectedIndex = previewStakeIndex >= 0 ? previewStakeIndex : undefined
  } else {
    initialStake = stakeRequested ? stake : undefined
  }

  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  const signedIn = Boolean(user)

  let accountSummary: {
    id: string
    firstName: string
    lastName: string
    fullName: string
    legalNameConfirmedAt: string | null
    kycVerifiedName: string | null
    kycFailureNotifiedAt: string | null
    kycStatus: KycStatus
  } | null = null
  if (signedIn) {
    const account = await readAccountProfile({ client: supabase })
    if (account !== null) {
      const isLegalNameConfirmed = account.legalNameConfirmedAt !== null
      accountSummary = {
        id: account.id,
        firstName: account.firstName,
        lastName: account.lastName,
        fullName: account.fullName,
        legalNameConfirmedAt: isLegalNameConfirmed ? account.legalNameConfirmedAt : null,
        kycVerifiedName: account.kycVerifiedName,
        kycFailureNotifiedAt: account.kycFailureNotifiedAt,
        kycStatus: account.kycStatus as KycStatus,
      }
    }
  } else if (previewMode) {
    accountSummary = {
      id: 'preview-account',
      firstName: 'Aroha',
      lastName: 'Williams',
      fullName: 'Aroha Williams',
      legalNameConfirmedAt: '2026-12-03T00:00:00Z',
      kycVerifiedName: 'Aroha Williams',
      kycFailureNotifiedAt: null,
      kycStatus: 'verified',
    }
  }

  const heroUrl = heroImageUrl(
    heroSlug,
    heroImageCount,
    process.env[R2_PUBLIC_URL_ENV],
    heroImageOrder,
  )

  return (
    <PurchaseJourney
      preview={preview}
      heroUrl={heroUrl}
      initialView={initialView}
      initialSelectedIndex={initialSelectedIndex}
      initialStakeValue={initialStake}
      initialSessionId={search.session_id}
      signedIn={signedIn}
      accountSummary={accountSummary}
      previewMode={previewMode}
    />
  )
}
