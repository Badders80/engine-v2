import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { PurchaseJourney } from '../../../../components/purchase/PurchaseJourney'
import { decideVerifyAccess, sanitizeReturnPath } from '../../../../lib/auth'
import { readAccountProfile } from '../../../../lib/mystable'
import {
  MULAN_PURCHASE_PREVIEW,
  viewFromSearch,
} from '../../../../lib/purchasePreview'
import { isPurchaseEnabled } from '../../../../lib/purchaseAvailability'
import type { KycStatus } from '../../../../lib/kycStatus'
import { heroImageUrl, R2_PUBLIC_URL_ENV } from '../../../../lib/site'
import { createSupabaseServerClient } from '../../../../utils/supabase/server'

export const dynamic = 'force-dynamic'

type InvestPageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ view?: string; preview?: string; stake?: string }>
}

export async function generateMetadata({ params }: InvestPageProps): Promise<Metadata> {
  const { slug } = await params
  if (slug !== MULAN_PURCHASE_PREVIEW.horse.slug) {
    return { title: 'Not found — Evolution Stables', robots: { index: false } }
  }
  return {
    title: `Invest in ${MULAN_PURCHASE_PREVIEW.horse.legalName} — Evolution Stables`,
    description:
      'Review the stake, legal pack, identity requirement and payment schedule before completing an investment.',
    robots: { index: false },
  }
}

export default async function InvestPage({ params, searchParams }: InvestPageProps) {
  const { slug } = await params
  const search = await searchParams

  // Visual-proof fixture. The engine-backed adapter replaces this data source
  // when the flow is wired; no purchase action is executed from this page yet.
  if (slug !== MULAN_PURCHASE_PREVIEW.horse.slug) notFound()

  if (!isPurchaseEnabled()) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-6 py-24" data-purchase-state="disabled">
        <p className="label-spec text-muted-foreground">Persistent preview</p>
        <h1 className="mt-5 text-section-heading font-light leading-display tracking-display text-heading">
          Buying is not available yet
        </h1>
        <p className="mt-5 max-w-xl text-body-small font-light leading-body text-ink">
          The persistent website is currently limited to public content while hosted payment
          infrastructure is completed.
        </p>
        <Link
          href={`/marketplace/${MULAN_PURCHASE_PREVIEW.horse.slug}`}
          className="label-action mt-8 inline-flex min-h-11 w-fit items-center rounded-pill border border-line px-6 text-heading"
        >
          Return to {MULAN_PURCHASE_PREVIEW.horse.legalName}
        </Link>
      </main>
    )
  }

  const initialView = viewFromSearch(search.view)
  const stake = Number(search.stake)
  const stakeIndex = Number.isFinite(stake)
    ? MULAN_PURCHASE_PREVIEW.quotes.findIndex((quote) => quote.stake === stake)
    : -1

  // Sprint 01, Slice A. The server owns the Verify and Sign gate: only the
  // terms stage is readable unauthenticated, and every deep link past terms
  // resolves the session and the confirmed legal name before it renders.
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  const signedIn = Boolean(user)

  let accountSummary: { id: string; fullName: string; kycStatus: KycStatus } | null = null
  if (signedIn) {
    const account = await readAccountProfile({ client: supabase })
    if (account !== null && account.legalNameConfirmedAt !== null) {
      accountSummary = {
        id: account.id,
        fullName: account.fullName,
        kycStatus: account.kycStatus as KycStatus,
      }
    }
  }

  if (initialView !== 'terms') {
    const returnQuery = stakeIndex >= 0 ? `&stake=${encodeURIComponent(String(stake))}` : ''
    const returnPath = sanitizeReturnPath(
      `/marketplace/${slug}/invest?view=${encodeURIComponent(initialView)}${returnQuery}`,
    )

    const account = signedIn ? await readAccountProfile({ client: supabase }) : null
    const decision = decideVerifyAccess({
      signedIn,
      hasConfirmedLegalName: Boolean(account?.legalNameConfirmedAt),
    })

    if (decision.kind === 'login') {
      redirect(`/login?next=${encodeURIComponent(returnPath)}`)
    }
    if (decision.kind === 'confirm-name') {
      redirect(`/login/confirm-name?next=${encodeURIComponent(returnPath)}`)
    }
    void returnPath
  }

  const heroUrl = heroImageUrl(
    MULAN_PURCHASE_PREVIEW.horse.slug,
    3,
    process.env[R2_PUBLIC_URL_ENV],
    [1, 2, 3],
  )

  return (
    <PurchaseJourney
      preview={MULAN_PURCHASE_PREVIEW}
      heroUrl={heroUrl}
      initialView={initialView}
      initialSelectedIndex={stakeIndex >= 0 ? stakeIndex : undefined}
      initialStakeValue={stakeIndex >= 0 ? stake : undefined}
      signedIn={signedIn}
      accountSummary={accountSummary}
      previewMode={search.preview === '1'}
    />
  )
}
