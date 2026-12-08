/**
 * Engine identity step endpoint for Screen 3 ("Identity Verification").
 * PLAN.md step 8 (`PLAN.md:234`, `:316`).
 */

import { NextResponse } from 'next/server'

import { beginOrConfirmIdentity } from '@/lib/purchase'
import { createSupabasePurchaseStore } from '@/lib/purchaseStoreSupabase'
import { createStripeGatewayFromEnv } from '@/lib/stripe'

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = (await request.json()) as {
      accountId?: unknown
      returnUrl?: unknown
      horseLegalName?: unknown
      stake?: unknown
    }

    const accountId = typeof body.accountId === 'string' ? body.accountId.trim() : ''
    const returnUrl = typeof body.returnUrl === 'string' ? body.returnUrl.trim() : ''
    const horseLegalName =
      typeof body.horseLegalName === 'string'
        ? body.horseLegalName.replace(/[\r\n]+/g, ' ').trim().slice(0, 180)
        : ''
    const stake =
      typeof body.stake === 'number' && Number.isFinite(body.stake) && body.stake > 0
        ? body.stake
        : undefined

    if (accountId === '' || returnUrl === '') {
      return NextResponse.json(
        { ok: false, reason: 'accountId and returnUrl are required' },
        { status: 400 },
      )
    }

    const store = createSupabasePurchaseStore()
    const stripe = createStripeGatewayFromEnv()
    const result = await beginOrConfirmIdentity(
      {
        accountId,
        returnUrl,
        ...(horseLegalName === '' ? {} : { horseLegalName }),
        ...(stake === undefined ? {} : { stake }),
      },
      store,
      stripe,
    )

    if (!result.ok) {
      return NextResponse.json(result, { status: 400 })
    }

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      { ok: false, reason: error instanceof Error ? error.message : 'identity verification failed' },
      { status: 500 },
    )
  }
}
