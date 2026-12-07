import { NextResponse } from 'next/server'
import { headers } from 'next/headers'

import { EngineApiError, postEngineCheckout } from '@/lib/engineClient'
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
 * Slice E. Website-owned checkout proxy: the single click opens one hosted
 * Stripe Checkout session behind the session-resolved account; the engine is
 * the only price authority and writes the checked-out row. The website never
 * receives a payment credential and never claims a sale.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!isPurchaseEnabled()) {
    return NextResponse.json(purchaseDisabledBody(), { status: PURCHASE_DISABLED_STATUS })
  }

  try {
    const supabase = await createSupabaseServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ ok: false, reason: 'sign in to continue to payment' }, { status: 401 })
    }

    const account = await readAccountProfile({ client: supabase })
    if (!account) {
      return NextResponse.json({ ok: false, reason: 'your investor account is not initialised yet' }, { status: 401 })
    }
    const body = (await request.json()) as {
      slug?: unknown
      dslId?: unknown
      stake?: unknown
      cancelPath?: unknown
      successPath?: unknown
      acceptance?: {
        pdsAccepted?: unknown
        saAccepted?: unknown
        declarationsAccepted?: unknown
        typedSignature?: unknown
      }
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
    const dslId = typeof body.dslId === 'string' ? body.dslId.trim() : ''
    const stake = Number(body.stake)
    if (slug === '' || dslId === '' || !Number.isFinite(stake) || stake <= 0) {
      return NextResponse.json(
        { ok: false, reason: 'slug, dslId, and a positive stake are required' },
        { status: 400 },
      )
    }

    const headerList = await headers()
    const originBase = resolvePurchaseOrigin({
      host: headerList.get('host'),
      forwardedHost: headerList.get('x-forwarded-host'),
      forwardedProto: headerList.get('x-forwarded-proto'),
    })

    // The browser asks for the cancel destination; the purchase return policy
    // decides whether it is allowed. A cancelled payment must come back to the
    // same horse, the same stake and the same route it left.
    const validatedCancelPath = resolvePurchaseReturnPath(body.cancelPath, slug)
    const cancelUrl = new URL(validatedCancelPath, originBase).toString()

    // The buyer asks where a successful payment should land. The purchase
    // return policy decides whether it is allowed, and the session id is
    // appended here on the server — it is never accepted from the browser.
    const validatedSuccessPath = resolvePurchaseReturnPath(body.successPath, slug)
    if (
      new URL(validatedSuccessPath, 'https://purchase-return.invalid').searchParams.has('session_id')
    ) {
      throw new PurchaseOriginError('the success path must not carry a session id')
    }
    // Stripe substitutes the literal placeholder, so it must not be encoded.
    const successUrl = `${originBase}${validatedSuccessPath}${
      validatedSuccessPath.includes('?') ? '&' : '?'
    }session_id={CHECKOUT_SESSION_ID}`

    const result = await postEngineCheckout({
      dslId,
      accountId: account.id,
      stake,
      acceptance: {
        pdsAccepted: body.acceptance?.pdsAccepted === true,
        saAccepted: body.acceptance?.saAccepted === true,
        declarationsAccepted: Array.isArray(body.acceptance?.declarationsAccepted)
          ? body.acceptance.declarationsAccepted.filter((item): item is string => typeof item === 'string')
          : [],
        typedSignature: typeof body.acceptance?.typedSignature === 'string' ? body.acceptance.typedSignature : '',
      },
      stripeIdentityId: null,
      successUrl,
      cancelUrl,
    })

    return NextResponse.json(
      {
        ok: true,
        checkout: {
          checkoutSessionId: result.checkoutSessionId,
          checkoutUrl: result.checkoutUrl,
          quote: result.quote,
        },
      },
      { status: 200 },
    )
  } catch (error) {
    if (error instanceof PurchaseOriginError) {
      return NextResponse.json({ ok: false, reason: error.message }, { status: 400 })
    }
    const status = error instanceof EngineApiError ? error.status : 500
    const mapped = error instanceof Error ? error.message : 'checkout could not open right now'
    if (status >= 500) {
      console.error('purchase checkout proxy failed', error)
      return NextResponse.json({ ok: false, reason: 'checkout could not open right now' }, { status })
    }
    return NextResponse.json({ ok: false, reason: mapped }, { status })
  }
}
