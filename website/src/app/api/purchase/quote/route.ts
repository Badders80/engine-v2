import { NextResponse } from 'next/server'

import { EngineApiError, fetchEngineQuote } from '@/lib/engineClient'
import {
  isPurchaseEnabled,
  purchaseDisabledBody,
  PURCHASE_DISABLED_STATUS,
} from '@/lib/purchaseAvailability'

/**
 * Slice B. Website-owned quote proxy: the browser never calls the engine
 * directly, and the fixture ladder never answers the active flow. The engine
 * remains the single price authority.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!isPurchaseEnabled()) {
    return NextResponse.json(purchaseDisabledBody(), { status: PURCHASE_DISABLED_STATUS })
  }

  try {
    const body = (await request.json()) as { dslId?: unknown; stake?: unknown }
    const dslId = typeof body.dslId === 'string' ? body.dslId.trim() : ''
    if (dslId === '') {
      return NextResponse.json({ ok: false, reason: 'dslId is required' }, { status: 400 })
    }

    const stake =
      typeof body.stake === 'number' && Number.isFinite(body.stake) ? body.stake : undefined

    const quote = await fetchEngineQuote(stake === undefined ? { dslId } : { dslId, stake })
    return NextResponse.json({ ok: true, quote }, { status: 200 })
  } catch (error) {
    const status = error instanceof EngineApiError ? error.status : 500
    const reason =
      error instanceof Error ? error.message : 'the quote could not be loaded right now'
    if (status >= 500) {
      console.error('purchase quote proxy failed', error)
      return NextResponse.json({ ok: false, reason: 'the quote could not be loaded right now' }, { status })
    }
    return NextResponse.json({ ok: false, reason }, { status })
  }
}
