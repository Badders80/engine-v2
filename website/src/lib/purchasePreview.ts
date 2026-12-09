/**
 * Purchase journey state, the preview fixture, and the shared live seed.
 *
 * `MULAN_PURCHASE_PREVIEW` is the visual-review fixture (`?preview=1`) only.
 * Live entry paths build their preview from the published listing through
 * `purchasePreviewForListing`, so no fixture trainer, legal version, or
 * client-computed price ever reaches a buyer.
 */

import { BUY_FLOW_REFUND_SENTENCE, requireInvestorSplit } from './engineClient'
import type { Listing } from './listings'
import { formatMonthYear } from './marketplace'

export const PURCHASE_STAGES = ['terms', 'kyc', 'accept', 'pay', 'confirm'] as const
export type PurchaseStage = (typeof PURCHASE_STAGES)[number]

export type PurchaseStageView =
  | PurchaseStage
  | 'confirming'
  | 'settling'
  | 'complete'
  | 'exception'

export type PurchaseKycState = 'verified' | 'required' | 'verification-pending' | 'failed'
export type PurchasePaymentState = 'ready' | 'declined' | 'cancelled'

export type PurchasePreviewState =
  | 'terms'
  | 'accept'
  | 'kyc'
  | 'kyc-pending'
  | 'kyc-verified'
  | 'kyc-failed'
  | 'pay'
  | 'payment-declined'
  | 'payment-cancelled'
  | 'confirming'
  | 'settling'
  | 'complete'
  | 'exception'

export type StakeQuote = {
  stake: number
  monthlyNzd: number
  initialNzd: number
}

export type PurchasePreview = {
  dslId: string
  horse: {
    slug: string
    legalName: string
    barnName: string
    trainer: string
  }
  offer: {
    horseName: string
    slug: string
    listedStake: number
    remainingStake: number
    minimumStake: number
    maximumStake?: number
    step: number
    investorSplit: number
    campaignEnd: string
    retailPerPercentMonth?: number
  }
  legal: {
    packVersion?: string
    pdsVersion?: string
    saVersion?: string
  }
  quotes: StakeQuote[]
  refundSentence: string
}

/**
 * Builds the complete min-to-remaining stake ladder in whole cents, so a
 * temporary 0.01% test step cannot be truncated by a fixed list length.
 */
export function buildStakeLadder(
  effectiveMinStake: number,
  maxStake: number,
  step: number,
): number[] {
  if (!Number.isFinite(effectiveMinStake) || effectiveMinStake <= 0) return []
  if (!Number.isFinite(step) || step <= 0) return []

  const minimumCents = Math.round(effectiveMinStake * 100)
  const stepCents = Math.round(step * 100)
  if (minimumCents <= 0 || stepCents <= 0) return []

  const maximumCents =
    Number.isFinite(maxStake) && Math.round(maxStake * 100) >= minimumCents
      ? Math.round(maxStake * 100)
      : minimumCents

  const ladder: number[] = []
  for (let stakeCents = minimumCents; stakeCents <= maximumCents; stakeCents += stepCents) {
    ladder.push(stakeCents / 100)
  }
  return ladder
}

// TEMPORARY TEST CONFIG: restore to 1% minimum and 0.5% increments after the
// low-value walk. Keeping this in the visual fixture makes preview and local
// live testing use the same temporary purchase granularity.
const PREVIEW_MIN_STAKE = 0.01
const PREVIEW_MAX_STAKE = 4.5
const PREVIEW_STEP = 0.01
const PREVIEW_RATE_PER_PERCENT = 65

const PREVIEW_QUOTES: StakeQuote[] = Array.from(
  { length: Math.round((PREVIEW_MAX_STAKE - PREVIEW_MIN_STAKE) / PREVIEW_STEP) + 1 },
  (_, index) => {
    const stake = Number((PREVIEW_MIN_STAKE + index * PREVIEW_STEP).toFixed(1))
    const stakeBps = Math.round(stake * 100)
    return {
      stake,
      monthlyNzd: Math.ceil((PREVIEW_RATE_PER_PERCENT * stakeBps) / 100),
      initialNzd: Math.ceil((5 * PREVIEW_RATE_PER_PERCENT * stakeBps) / 100),
    }
  },
)

export const MULAN_PURCHASE_PREVIEW: PurchasePreview = {
  dslId: 'ff316bf4-dce2-4160-b502-c89b58adf632',
  horse: {
    slug: 'mulan-the-brave',
    legalName: 'Mulan The Brave (NZ)',
    barnName: 'Mulan',
    trainer: 'Kevin & Stephen Gray',
  },
  offer: {
    horseName: 'Mulan The Brave (NZ)',
    slug: 'mulan-the-brave',
    listedStake: 5,
    remainingStake: 5,
    minimumStake: PREVIEW_MIN_STAKE,
    maximumStake: PREVIEW_MAX_STAKE,
    step: PREVIEW_STEP,
    investorSplit: 75,
    campaignEnd: 'Jun 2028',
    retailPerPercentMonth: PREVIEW_RATE_PER_PERCENT,
  },
  legal: {
    packVersion: '1.0.5',
    pdsVersion: '1.0.5',
    saVersion: '1.0.5',
  },
  quotes: PREVIEW_QUOTES,
  refundSentence:
    'If the horse is retired or the lease ends early, the leaseholder receives a pro-rata refund of the unused lease fee for the full months remaining.',
}

/**
 * The one live seed shared by the desktop modal and the mobile route.
 *
 * Every field comes from the published listing. Nothing here is a price: the
 * engine quote is the only price authority (see `PurchaseJourney`). The single
 * seeded quote carries the published minimum stake with zero amounts on
 * purpose, so a live path can never show a figure the engine has not quoted.
 *
 * A listing without a published investor split cannot seed a purchase journey;
 * `requireInvestorSplit` refuses it rather than falling back to a fixture.
 */
export function purchasePreviewForListing(listing: Listing): PurchasePreview {
  const {
    endDate,
    listedStake,
    stakeRemaining,
    minStake,
    step,
    retailMonthlyPerPercent,
  } = listing
  if (
    endDate === null ||
    listedStake === null ||
    stakeRemaining === null ||
    minStake === null ||
    step === null ||
    retailMonthlyPerPercent === null
  ) {
    throw new Error('Listing is missing required commercial terms')
  }
  return {
    dslId: listing.id,
    horse: {
      slug: listing.horse.slug,
      legalName: listing.horse.legalName,
      barnName: listing.horse.legalName.replace(/\s*\(NZ\)\s*$/i, ''),
      trainer: listing.trainer?.displayName ?? listing.trainer?.company ?? '',
    },
    offer: {
      horseName: listing.horse.legalName,
      slug: listing.horse.slug,
      listedStake,
      remainingStake: stakeRemaining,
      minimumStake: minStake,
      step,
      investorSplit: requireInvestorSplit(listing.investorSplit),
      campaignEnd: formatMonthYear(endDate) ?? endDate,
      retailPerPercentMonth: retailMonthlyPerPercent,
    },
    legal: {},
    quotes: [{ stake: minStake, monthlyNzd: 0, initialNzd: 0 }],
    refundSentence: BUY_FLOW_REFUND_SENTENCE,
  }
}

/** Formats a stake percentage exactly as the purchase surfaces show it. */
export function formatStake(value: number): string {
  return `${String(value)}%`
}

/** Formats an NZD amount in whole dollars with zero decimals (`R-DISP-01`). */
export function formatMoney(value: number): string {
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

/** Stake equality with the engine's two-decimal tolerance. */
export function stakeEquals(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.005
}

export function viewFromSearch(value: string | undefined): PurchasePreviewState {
  const allowed: readonly PurchasePreviewState[] = [
    'terms',
    'accept',
    'kyc',
    'kyc-pending',
    'kyc-verified',
    'kyc-failed',
    'pay',
    'payment-declined',
    'payment-cancelled',
    'confirming',
    'settling',
    'complete',
    'exception',
  ]
  return allowed.includes(value as PurchasePreviewState)
    ? (value as PurchasePreviewState)
    : 'terms'
}
