/**
 * Fixture data for the purchase-journey visual shell.
 *
 * These values mirror the approved Mulan pilot terms so the visual hierarchy can
 * be reviewed before any endpoint is wired. The website still treats the engine
 * as the price authority once the flow is implemented.
 */

export const PURCHASE_STAGES = ['terms', 'verify', 'pay'] as const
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
  | 'verify'
  | 'kyc-pending'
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
    listedStake: number
    remainingStake: number
    minimumStake: number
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

export const MULAN_PURCHASE_PREVIEW: PurchasePreview = {
  dslId: 'ff316bf4-dce2-4160-b502-c89b58adf632',
  horse: {
    slug: 'mulan-the-brave',
    legalName: 'Mulan The Brave (NZ)',
    barnName: 'Mulan',
    trainer: 'Kevin & Stephen Gray',
  },
  offer: {
    listedStake: 5,
    remainingStake: 5,
    minimumStake: 0.5,
    step: 0.5,
    investorSplit: 75,
    campaignEnd: 'Jun 2027',
    retailPerPercentMonth: 65,
  },
  legal: {
    packVersion: '1.0.4',
    pdsVersion: '1.0.4',
    saVersion: '1.0.4',
  },
  quotes: [
    { stake: 0.5, monthlyNzd: 33, initialNzd: 163 },
    { stake: 1, monthlyNzd: 65, initialNzd: 325 },
    { stake: 1.5, monthlyNzd: 98, initialNzd: 488 },
    { stake: 2, monthlyNzd: 130, initialNzd: 650 },
    { stake: 2.5, monthlyNzd: 163, initialNzd: 813 },
    { stake: 3, monthlyNzd: 195, initialNzd: 975 },
    { stake: 3.5, monthlyNzd: 228, initialNzd: 1138 },
    { stake: 4, monthlyNzd: 260, initialNzd: 1300 },
    { stake: 4.5, monthlyNzd: 293, initialNzd: 1463 },
    { stake: 5, monthlyNzd: 325, initialNzd: 1625 },
  ],
  refundSentence:
    'If the horse is retired or the lease ends early, the leaseholder receives a pro-rata refund of the unused lease fee for the full months remaining.',
}

export function viewFromSearch(value: string | undefined): PurchasePreviewState {
  const allowed: readonly PurchasePreviewState[] = [
    'terms',
    'verify',
    'kyc-pending',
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
