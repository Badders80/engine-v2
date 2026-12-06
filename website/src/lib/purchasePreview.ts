/**
 * Fixture data for the purchase-journey visual shell.
 *
 * These values mirror the approved Mulan pilot terms so the visual hierarchy can
 * be reviewed before any endpoint is wired. The website still treats the engine
 * as the price authority once the flow is implemented.
 */

export const PURCHASE_STAGES = ['terms', 'accept', 'kyc', 'pay', 'confirm'] as const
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
    packVersion: string
    pdsVersion: string
    saVersion: string
  }
  quotes: StakeQuote[]
  refundSentence: string
}

const PREVIEW_MIN_STAKE = 0.1
const PREVIEW_MAX_STAKE = 4.5
const PREVIEW_STEP = 0.1
const PREVIEW_RATE_PER_PERCENT = 65

const PREVIEW_QUOTES: StakeQuote[] = Array.from(
  { length: Math.round((PREVIEW_MAX_STAKE - PREVIEW_MIN_STAKE) / PREVIEW_STEP) + 1 },
  (_, index) => {
    const stake = Number((PREVIEW_MIN_STAKE + index * PREVIEW_STEP).toFixed(1))
    const monthlyNzd = Math.ceil(PREVIEW_RATE_PER_PERCENT * stake)
    return {
      stake,
      monthlyNzd,
      initialNzd: monthlyNzd * 5,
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
    packVersion: '1.0.4',
    pdsVersion: '1.0.4',
    saVersion: '1.0.4',
  },
  quotes: PREVIEW_QUOTES,
  refundSentence:
    'If the horse is retired or the lease ends early, the leaseholder receives a pro-rata refund of the unused lease fee for the full months remaining.',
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
