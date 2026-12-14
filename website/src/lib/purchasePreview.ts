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
    microchip: string | null
    lifeNumber: string | null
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
    campaignEndDate: string
    distributionSchedule: string
    syndicateSize: number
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
 * Builds the complete min-to-remaining stake ladder in whole cents, so the
 * ladder cannot be truncated by a fixed list length.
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

export const DEFAULT_STARTING_STAKE = 1

/**
 * Picks the default Step 1 stake index from a ladder of stakes.
 * Always starts at 1.00% when available on the ladder; otherwise chooses the
 * nearest valid rung (e.g. remaining stake if under 1.00%, or minimum stake if
 * above 1.00%).
 */
export function defaultStakeIndex(stakes: number[]): number {
  if (stakes.length === 0) return 0
  const exactIndex = stakes.findIndex((value) => stakeEquals(value, DEFAULT_STARTING_STAKE))
  if (exactIndex >= 0) return exactIndex

  let bestIndex = 0
  let bestDistance = Number.POSITIVE_INFINITY
  for (let i = 0; i < stakes.length; i += 1) {
    const distance = Math.abs(stakes[i] - DEFAULT_STARTING_STAKE)
    if (distance < bestDistance) {
      bestDistance = distance
      bestIndex = i
    }
  }
  return bestIndex
}

export function defaultStartingStake(ladder: number[]): number | undefined {
  if (ladder.length === 0) return undefined
  return ladder[defaultStakeIndex(ladder)]
}

const PREVIEW_MIN_STAKE = 0.01
const PREVIEW_MAX_STAKE = 4.5
const PREVIEW_STEP = 0.01
const PREVIEW_RATE_PER_PERCENT = 65
const PREVIEW_MIN_CENTS = Math.round(PREVIEW_MIN_STAKE * 100)
const PREVIEW_MAX_CENTS = Math.round(PREVIEW_MAX_STAKE * 100)
const PREVIEW_STEP_CENTS = Math.round(PREVIEW_STEP * 100)

const PREVIEW_QUOTES: StakeQuote[] = Array.from(
  { length: Math.floor((PREVIEW_MAX_CENTS - PREVIEW_MIN_CENTS) / PREVIEW_STEP_CENTS) + 1 },
  (_, index) => {
    const stakeBps = PREVIEW_MIN_CENTS + index * PREVIEW_STEP_CENTS
    return {
      stake: stakeBps / 100,
      monthlyNzd: Math.ceil((PREVIEW_RATE_PER_PERCENT * stakeBps) / 100),
      initialNzd: Math.ceil((5 * PREVIEW_RATE_PER_PERCENT * stakeBps) / 100),
    }
  },
)

export const MULAN_PURCHASE_DOCUMENTS = {
  pack: {
    version: '1.0.5',
    pds: {
      markdown: `# Product Disclosure Statement

## Offer summary

This is a preview of the Product Disclosure Statement used by the purchase flow. It is not the executed legal pack.

| Item | Detail |
| :--- | :--- |
| Horse | Mulan The Brave (NZ) |
| Product | Subscription float |

## Important information

Review the complete document before accepting it.

- The offer is linked to a published syndicate listing.
- The displayed terms are a visual fixture.
- Payment remains unavailable in preview mode.`,
      hash: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    },
    sa: {
      markdown: `# Syndicate Agreement

## 1. Formation

This is a preview of the Syndicate Agreement used by the purchase flow. It is not the executed legal pack.

### 1.1 Parties

The buyer and Evolution Stables are the parties to this agreement.

1. The buyer confirms the declarations below.
2. The buyer accepts the agreement online.
3. The executed pack is issued after settlement.`,
      hash: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    },
  },
  declarations: [
    'I am at least 18 years of age.',
    'I am not disqualified or excluded under NZTR rules.',
    'I understand participation is a fixed-term leasehold interest.',
    'I will provide proof of address when requested.',
  ],
} as const

export const MULAN_PURCHASE_PREVIEW: PurchasePreview = {
  dslId: 'ff316bf4-dce2-4160-b502-c89b58adf632',
  horse: {
    slug: 'mulan-the-brave',
    legalName: 'Mulan The Brave (NZ)',
    barnName: 'Mulan',
    trainer: 'Kevin & Stephen Gray',
    microchip: '985125000128426',
    lifeNumber: 'NZ00460867',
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
    campaignEndDate: '2028-06-30',
    distributionSchedule: 'quarterly',
    syndicateSize: 5,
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
    distributionSchedule,
    retailMonthlyPerPercent,
  } = listing
  if (
    endDate === null ||
    listedStake === null ||
    stakeRemaining === null ||
    minStake === null ||
    step === null ||
    distributionSchedule === null ||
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
      microchip: listing.horse.microchip,
      lifeNumber: listing.horse.lifeNumber,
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
      campaignEndDate: endDate,
      distributionSchedule,
      syndicateSize: listedStake,
      retailPerPercentMonth: retailMonthlyPerPercent,
    },
    legal: {},
    quotes: [{ stake: minStake, monthlyNzd: 0, initialNzd: 0 }],
    refundSentence: BUY_FLOW_REFUND_SENTENCE,
  }
}

/** Formats a percentage with the purchase flow's locked two-decimal precision. */
export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`
}

/** Formats the investor return, which is displayed as a whole percentage. */
export function formatWholePercent(value: number): string {
  return `${value.toFixed(0)}%`
}

/** Formats a stake percentage exactly as the purchase surfaces show it. */
export function formatStake(value: number): string {
  return formatPercent(value)
}

const AUCKLAND_MONTH_FORMAT = new Intl.DateTimeFormat('en-NZ', {
  month: 'numeric',
  timeZone: 'Pacific/Auckland',
  year: 'numeric',
})

function calendarMonthIndex(value: string | null | undefined): number | null {
  const match = value?.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  if (!Number.isInteger(year) || month < 1 || month > 12) return null
  return year * 12 + month - 1
}

/**
 * Inclusive full-calendar months remaining in a lease, matching the engine's
 * legal term count. The current and final months both count.
 */
export function monthsRemainingInLease(
  endDate: string | null | undefined,
  now: Date = new Date(),
): number | null {
  const endMonth = calendarMonthIndex(endDate)
  if (endMonth === null) return null

  const parts = AUCKLAND_MONTH_FORMAT.formatToParts(now)
  const year = Number(parts.find((part) => part.type === 'year')?.value)
  const month = Number(parts.find((part) => part.type === 'month')?.value)
  if (!Number.isInteger(year) || month < 1 || month > 12) return null

  const months = endMonth - (year * 12 + month - 1) + 1
  return months > 0 ? months : null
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
const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const

/** Returns the next NZ calendar month and year, e.g. `Jan 2027`. */
export function nextNzMonthYearLabel(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-NZ', {
    timeZone: 'Pacific/Auckland',
    month: 'numeric',
    year: 'numeric',
  }).formatToParts(now)
  const nzMonth = Number(parts.find((part) => part.type === 'month')?.value)
  const nzYear = Number(parts.find((part) => part.type === 'year')?.value)
  const nextMonth = SHORT_MONTHS[nzMonth % 12]
  const nextYear = nzMonth === 12 ? nzYear + 1 : nzYear
  return `${nextMonth} ${nextYear}`
}

/**
 * Returns the calendar month and year immediately preceding an ISO date, e.g.
 * `'2028-06-30'` -> `'May 2028'`. Used for the final recurring billing date
 * (1 month before lease expiry, since the final month is paid in advance).
 */
export function previousMonthYearLabel(isoDate: string | null | undefined): string | null {
  const match = isoDate?.trim().match(/^(\d{4})-(\d{2})(?:-\d{2})?$/)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  if (!Number.isInteger(year) || month < 1 || month > 12) return null
  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  return `${SHORT_MONTHS[prevMonth - 1]} ${prevYear}`
}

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
    'complete',
    'exception',
  ]
  return allowed.includes(value as PurchasePreviewState)
    ? (value as PurchasePreviewState)
    : 'terms'
}
