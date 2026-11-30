import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { PurchaseJourney } from '../../../../components/purchase/PurchaseJourney'
import { decideVerifyAccess, sanitizeReturnPath } from '../../../../lib/auth'
import { readAccountProfile } from '../../../../lib/mystable'
import {
  MULAN_PURCHASE_PREVIEW,
  viewFromSearch,
} from '../../../../lib/purchasePreview'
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
