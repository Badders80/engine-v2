import { NextResponse } from 'next/server'

import { readMyStable } from '@/lib/mystable'
import {
  isPurchaseEnabled,
  purchaseDisabledBody,
  PURCHASE_DISABLED_STATUS,
} from '@/lib/purchaseAvailability'
import { createSupabaseServerClient } from '@/utils/supabase/server'

/**
 * Slice 09G. The settlement read the browser may make.
 *
 * The session resolves the account and the sale through `readMyStable`, the
 * only file allowed to read `accounts` and `sales`. A checkout session with no
 * sale row yet is reported as pending and never as owned: the holding appears
 * only after the webhook has written it.
 */
export async function GET(request: Request): Promise<NextResponse> {
  if (!isPurchaseEnabled()) {
    return NextResponse.json(purchaseDisabledBody(), { status: PURCHASE_DISABLED_STATUS })
  }

  try {
    const sessionId = new URL(request.url).searchParams.get('session_id')?.trim() ?? ''
    if (sessionId === '') {
      return NextResponse.json({ ok: false, reason: 'session_id is required' }, { status: 400 })
    }

    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json(
        { ok: false, reason: 'sign in to check your purchase status' },
        { status: 401 },
      )
    }

    const view = await readMyStable({ client: supabase, checkoutSessionId: sessionId })
    const sale = view.sales.find((record) => record.stripeSessionId === sessionId) ?? null

    return NextResponse.json(
      {
        ok: true,
        state: sale === null ? 'settling' : 'complete',
        pendingSessionId: view.pendingSessionId,
        pendingNotice: view.pendingNotice,
        sale:
          sale === null
            ? null
            : {
                id: sale.id,
                contractId: sale.contractId,
                stake: sale.stake,
                amount: sale.amount,
                pdsHash: sale.pdsHash,
                saHash: sale.saHash,
                executedPackPdfHash: sale.executedPackPdfHash,
                createdAt: sale.createdAt,
                stripeSessionId: sale.stripeSessionId,
              },
      },
      { status: 200 },
    )
  } catch (error) {
    console.error('purchase status read failed', error)
    return NextResponse.json(
      { ok: false, reason: 'the purchase status could not be read right now' },
      { status: 500 },
    )
  }
}
