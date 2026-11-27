import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { PurchaseJourney } from '../../../../components/purchase/PurchaseJourney'
import {
  MULAN_PURCHASE_PREVIEW,
  viewFromSearch,
} from '../../../../lib/purchasePreview'
import { heroImageUrl, R2_PUBLIC_URL_ENV } from '../../../../lib/site'

export const dynamic = 'force-dynamic'

type InvestPageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ view?: string; preview?: string }>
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
      initialView={viewFromSearch(search.view)}
      previewMode={search.preview === '1'}
    />
  )
}
