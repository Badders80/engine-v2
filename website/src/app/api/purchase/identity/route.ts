import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { EngineApiError, postEngineIdentity } from '@/lib/engineClient'
import { purchaseNameBlockReason } from '@/lib/nameConfirmation'
import { readAccountProfile } from '@/lib/mystable'
import {
  PurchaseOriginError,
  resolvePurchaseOrigin,
  resolvePurchaseReturnPath,
} from '@/lib/purchaseOrigins'
import {
  isPurchaseEnabled,
  purchaseDisabledBody,
  PURCHASE_DISABLED_STATUS,
} from '@/lib/purchaseAvailability'
import { createSupabaseServerClient } from '@/utils/supabase/server'

/**
 * Slice D. Website-owned identity proxy. POST starts Stripe Identity (or, for
 * an already-verified account, confirms it against the signed-in account);
 * GET returns the session-resolved KYC status for the re-check control. The
 * browser never names an account (Sprint 01 REVIEW CRITICAL-2).
 */
export async function GET(): Promise<NextResponse> {
  if (!isPurchaseEnabled()) {
    return NextResponse.json(purchaseDisabledBody(), { status: PURCHASE_DISABLED_STATUS })
  }

  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ ok: false, reason: 'sign in to check your identity status' }, { status: 401 })
    }
    const account = await readAccountProfile({ client: supabase })
    if (!account) {
      return NextResponse.json({ ok: false, reason: 'your investor account is not initialised yet' }, { status: 401 })
    }
    return NextResponse.json(
      {
        ok: true,
        kycStatus: account.kycStatus,
        legalNameConfirmed: account.legalNameConfirmedAt !== null,
        kycVerifiedName: account.kycVerifiedName,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error('identity status read failed', error)
    return NextResponse.json({ ok: false, reason: 'the identity status could not be read right now' }, { status: 500 })
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isPurchaseEnabled()) {
    return NextResponse.json(purchaseDisabledBody(), { status: PURCHASE_DISABLED_STATUS })
  }

  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ ok: false, reason: 'sign in to start identity verification' }, { status: 401 })
    }

    const account = await readAccountProfile({ client: supabase })
    if (!account) {
      return NextResponse.json({ ok: false, reason: 'your investor account is not initialised yet' }, { status: 401 })
    }
    const body = (await request.json()) as {
      slug?: unknown
      returnPath?: unknown
      returnUrl?: unknown
      acceptance?: {
        pdsAccepted?: unknown
        saAccepted?: unknown
        declarationsAccepted?: unknown
        typedSignature?: unknown
      }
    }
    if (body.returnUrl !== undefined) {
      return NextResponse.json({ ok: false, reason: 'returnUrl is no longer accepted' }, { status: 400 })
    }

    const nameBlock = purchaseNameBlockReason({
      fullName: account.fullName,
      legalNameConfirmedAt: account.legalNameConfirmedAt,
      kycVerifiedName: account.kycVerifiedName,
      typedSignature:
        typeof body.acceptance?.typedSignature === 'string' ? body.acceptance.typedSignature : '',
    })
    if (nameBlock !== null) {
      return NextResponse.json({ ok: false, reason: nameBlock }, { status: 403 })
    }

    const slug = typeof body.slug === 'string' && /^[a-z0-9-]+$/.test(body.slug) ? body.slug : ''
    if (slug === '') {
      return NextResponse.json({ ok: false, reason: 'slug is required' }, { status: 400 })
    }

    const headerList = await headers()
    const origin = resolvePurchaseOrigin({
      host: headerList.get('host'),
      forwardedHost: headerList.get('x-forwarded-host'),
      forwardedProto: headerList.get('x-forwarded-proto'),
    })
    const returnPath = resolvePurchaseReturnPath(body.returnPath, slug)
    const returnUrl = new URL(returnPath, origin).toString()

    const outcome = await postEngineIdentity({
      accountId: account.id,
      acceptance: {
        pdsAccepted: body.acceptance?.pdsAccepted === true,
        saAccepted: body.acceptance?.saAccepted === true,
        declarationsAccepted: Array.isArray(body.acceptance?.declarationsAccepted)
          ? body.acceptance.declarationsAccepted.filter((item): item is string => typeof item === 'string')
          : [],
        typedSignature: typeof body.acceptance?.typedSignature === 'string' ? body.acceptance.typedSignature : '',
      },
      confirmedFullName: account.fullName,
      returnUrl,
    })

    return NextResponse.json({ ok: true, outcome }, { status: 200 })
  } catch (error) {
    if (error instanceof PurchaseOriginError) {
      return NextResponse.json({ ok: false, reason: error.message }, { status: 400 })
    }
    const status = error instanceof EngineApiError ? error.status : 500
    const mapped =
      error instanceof Error ? error.message : 'identity verification could not start right now'
    if (status >= 500) {
      console.error('purchase identity proxy failed', error)
      return NextResponse.json(
        { ok: false, reason: 'identity verification could not start right now' },
        { status },
      )
    }
    return NextResponse.json({ ok: false, reason: mapped }, { status })
  }
}
