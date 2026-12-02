import { NextResponse } from 'next/server'

import { EngineApiError, fetchEngineDocuments } from '@/lib/engineClient'
import { purchaseNameBlockReason } from '@/lib/nameConfirmation'
import { readAccountProfile } from '@/lib/mystable'
import {
  isPurchaseEnabled,
  purchaseDisabledBody,
  PURCHASE_DISABLED_STATUS,
} from '@/lib/purchaseAvailability'
import { createSupabaseServerClient } from '@/utils/supabase/server'

/**
 * Slice C. Website-owned documents proxy: the session resolves the account
 * id and the confirmed-name gate; the browser never selects an account
 * (Sprint 01 REVIEW CRITICAL-2). The engine stays the only legal compiler.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!isPurchaseEnabled()) {
    return NextResponse.json(purchaseDisabledBody(), { status: PURCHASE_DISABLED_STATUS })
  }

  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ ok: false, reason: 'sign in to review the investor pack' }, { status: 401 })
    }

    const account = await readAccountProfile({ client: supabase })
    if (!account) {
      return NextResponse.json({ ok: false, reason: 'your investor account is not initialised yet' }, { status: 401 })
    }
    const nameBlock = purchaseNameBlockReason({
      fullName: account.fullName,
      legalNameConfirmedAt: account.legalNameConfirmedAt,
      kycVerifiedName: account.kycVerifiedName,
    })
    if (nameBlock !== null) {
      return NextResponse.json({ ok: false, reason: nameBlock }, { status: 403 })
    }

    const body = (await request.json()) as {
      dslId?: unknown
      stake?: unknown
      executedDate?: unknown
    }
    const dslId = typeof body.dslId === 'string' ? body.dslId.trim() : ''
    const stake = Number(body.stake)
    const executedDate =
      typeof body.executedDate === 'string' && body.executedDate.trim() !== '' ? body.executedDate : undefined

    if (dslId === '' || !Number.isFinite(stake)) {
      return NextResponse.json(
        { ok: false, reason: 'dslId and stake are required' },
        { status: 400 },
      )
    }

    const documents = await fetchEngineDocuments({
      dslId,
      accountId: account.id,
      stake,
      ...(executedDate === undefined ? {} : { executedDate }),
    })

    return NextResponse.json(
      {
        ok: true,
        documents: {
          quote: documents.quote,
          pack: documents.pack,
          declarations: documents.declarations,
        },
      },
      { status: 200 },
    )
  } catch (error) {
    const status = error instanceof EngineApiError ? error.status : 500
    const mapped =
      error instanceof Error ? error.message : 'the investor pack could not be loaded right now'
    if (status >= 500) {
      console.error('purchase documents proxy failed', error)
      return NextResponse.json(
        { ok: false, reason: 'the investor pack could not be loaded right now' },
        { status },
      )
    }
    return NextResponse.json({ ok: false, reason: mapped }, { status })
  }
}
