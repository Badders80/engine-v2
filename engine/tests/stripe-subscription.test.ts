import { afterEach, describe, expect, it, vi } from 'vitest'

import { saveDsl } from '../src/lib/dsl'
import {
  monthlyBillingSchedule,
  openCheckoutSession,
  recordWebhookEvent,
  SA_DECLARATIONS,
} from '../src/lib/purchase'
import { createInMemoryPurchaseStore } from '../src/lib/purchaseStore'
import { createStripeGatewayFromEnv, type StripeGateway } from '../src/lib/stripe'
import { approvedDraft, seedStore as seedDslRecords } from './helpers/dsl-fixture'

afterEach(() => {
  vi.unstubAllGlobals()
})

async function seedVerifiedFloatFixture() {
  const store = createInMemoryPurchaseStore()
  const { horse, trainer, owner } = await seedDslRecords(store, {
    horse: {
      slug: 'mulan-the-brave',
      legalName: 'Mulan The Brave (NZ)',
      foalingDate: '2022-10-02',
      sex: 'Filly',
      colour: 'Bay',
      breeder: 'Waikato Stud',
      sireName: 'Savabeel',
      damName: 'Brave Lady',
      microchip: '985125000128426',
      lifeNumber: 'NZ00460867',
    },
    trainer: {
      displayName: 'Kevin & Stephen Gray',
      company: 'Copper Belt Lodge',
      location: 'Palmerston North',
    },
    owner: {
      displayName: 'Evolution Bloodstock Ltd',
      contact: 'Alex Baddeley',
    },
  })
  const saved = await saveDsl(
    {
      horseId: horse.id,
      trainerId: trainer.id,
      ownerId: owner.id,
      dsl: approvedDraft({
        termStart: '2026-12-01',
        endDate: '2027-06-30',
        paymentModel: 'subscription_float',
        closeStyle: 'fourteen_day',
        status: 'available',
        published: true,
        wholesaleMonthlyPerPercent: 60,
        investorSplit: 75,
        listedStake: 5,
        minStake: 0.01,
        step: 0.01,
        distributionSchedule: 'Quarterly from official NZTR results.',
      }),
    },
    store,
  )
  if (!saved.ok) throw new Error(saved.reason)

  const account = await store.insertAccount({
    id: 'acc-sub-test-1',
    email: 'investor@example.com',
    fullName: 'Aroha Williams',
    kycStatus: 'verified',
    kycVerifiedName: 'Aroha Williams',
    stripeIdentitySessionId: 'vs_test_verified_1',
  })
  return { store, dsl: saved.value.dsl, account }
}

describe('Stripe recurring monthly billing schedule and lifecycle', () => {
  it('anchors first bill on 1st of next NZ month and cancels after the bill 1 month before expiry', () => {
    // 7-month lease: Dec 2026 -> Jun 2027.
    // Upfront pays Dec 2026 + Jan 2027 + 3-mo refundable deposit.
    // Recurring bills Jan 1 (Feb), Feb 1 (Mar), Mar 1 (Apr), Apr 1 (May), May 1 (Jun).
    // Final bill is 1st May 2027; cancel_at is 15th May 2027 (NZST +12).
    const schedule = monthlyBillingSchedule('2026-12-15', '2027-06-30')
    expect(schedule).not.toBeNull()
    expect(schedule?.billingStartsLabel).toBe('1st Jan 2027')
    expect(schedule?.finalBillLabel).toBe('1st May 2027')
    // 2027-01-01 00:00 NZDT (+13) = 2026-12-31T11:00:00.000Z
    expect(schedule?.billingStartsAtIso).toBe('2026-12-31T11:00:00.000Z')
    // 2027-05-15 00:00 NZST (+12) = 2027-05-14T12:00:00.000Z
    expect(schedule?.cancelAtIso).toBe('2027-05-14T12:00:00.000Z')
  })

  it('sends off_session card saving and recurring billing disclosure in Stripe Checkout', async () => {
    const captured: { url: string; body: string }[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        captured.push({ url: String(url), body: String(init?.body ?? '') })
        return new Response(
          JSON.stringify({ id: 'cs_test_sub_1', url: 'https://checkout.stripe.com/c/pay/cs_test_sub_1' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }),
    )

    const gateway = createStripeGatewayFromEnv({ STRIPE_SECRET_KEY: 'sk_test_fake_key_123' })
    await gateway.createCheckoutSession({
      dslId: 'dsl-1',
      accountId: 'acc-1',
      checkoutId: 'chk-1',
      horseLegalName: 'Mulan The Brave (NZ)',
      stake: 1,
      amountNzd: 325,
      executedDate: '2026-12-15',
      stripeIdentityId: 'vs_test_1',
      successUrl: 'https://www.evolutionstables.nz/success',
      cancelUrl: 'https://www.evolutionstables.nz/cancel',
      customerEmail: 'investor@example.com',
      paymentModel: 'subscription_float',
      monthlyAmountNzd: 65,
      billingStartsLabel: '1st Jan 2027',
      finalBillingLabel: '1st May 2027',
    })

    const params = new URLSearchParams(captured[0].body)
    expect(params.get('mode')).toBe('payment')
    expect(params.get('customer_creation')).toBe('always')
    expect(params.get('customer_email')).toBe('investor@example.com')
    expect(params.get('payment_intent_data[setup_future_usage]')).toBe('off_session')
    expect(params.get('line_items[0][price_data][product_data][description]')).toContain(
      '3-month refundable deposit',
    )
    expect(params.get('line_items[0][price_data][product_data][description]')).toContain(
      '$65 NZD billed automatically on the 1st of each month from 1st Jan 2027',
    )
    expect(params.get('custom_text[submit][message]')).toContain(
      'billed $65 NZD on the 1st of each month from 1st Jan 2027 to 1st May 2027 (your final month is already covered by the month paid in advance).',
    )
  })

  it('creates a monthly subscription on checkout.session.completed and updates status on invoice/subscription webhooks', async () => {
    const { store, dsl, account } = await seedVerifiedFloatFixture()
    const createdSubs: Parameters<NonNullable<StripeGateway['createMonthlySubscription']>>[0][] = []
    let checkoutInput: Parameters<StripeGateway['createCheckoutSession']>[0] | null = null

    const stripe: StripeGateway = {
      async createIdentitySession() {
        throw new Error('unused')
      },
      async retrieveIdentitySession() {
        throw new Error('unused')
      },
      async createCheckoutSession(input) {
        checkoutInput = input
        return { id: 'cs_test_recurring_1', url: 'https://checkout.stripe.com/c/pay/cs_test_recurring_1' }
      },
      async retrievePaymentIntentPaymentMethod(pi) {
        expect(pi).toBe('pi_test_1')
        return 'pm_test_card_1'
      },
      async createMonthlySubscription(input) {
        createdSubs.push(input)
        return { id: 'sub_test_monthly_1', status: 'active' }
      },
    }

    const opened = await openCheckoutSession(
      {
        dslId: dsl.id,
        accountId: account.id,
        stake: 1,
        executedDate: '2026-12-15',
        acceptance: {
          pdsAccepted: true,
          saAccepted: true,
          declarationsAccepted: [...SA_DECLARATIONS],
          typedSignature: 'Aroha Williams',
        },
        successUrl: 'https://www.evolutionstables.nz/marketplace/mulan-the-brave/invest?view=confirming&session_id={CHECKOUT_SESSION_ID}',
        cancelUrl: 'https://www.evolutionstables.nz/marketplace/mulan-the-brave/invest?view=payment-cancelled',
      },
      store,
      stripe,
    )
    expect(opened.ok).toBe(true)
    expect(checkoutInput).not.toBeNull()
    expect(checkoutInput!.stripeIdentityId).toBe('vs_test_verified_1')
    expect(checkoutInput!.paymentModel).toBe('subscription_float')
    expect(checkoutInput!.monthlyAmountNzd).toBe(65)
    expect(checkoutInput!.billingStartsLabel).toBe('1st Jan 2027')
    expect(checkoutInput!.finalBillingLabel).toBe('1st May 2027')

    const checkoutRow = (await store.listCheckoutSessions())[0]
    const completed = await recordWebhookEvent(
      {
        id: 'evt_checkout_1',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: 'cs_test_recurring_1',
            payment_status: 'paid',
            amount_total: 32500,
            currency: 'nzd',
            customer: 'cus_test_1',
            payment_intent: 'pi_test_1',
            metadata: {
              checkout_id: checkoutRow.id,
              stripe_identity_id: 'vs_test_verified_1',
            },
          },
        },
      },
      store,
      undefined,
      stripe,
    )
    expect(completed.ok).toBe(true)
    if (!completed.ok || completed.value.action !== 'sale_written') throw new Error('expected sale_written')

    expect(createdSubs).toHaveLength(1)
    expect(createdSubs[0].customerId).toBe('cus_test_1')
    expect(createdSubs[0].paymentMethodId).toBe('pm_test_card_1')
    expect(createdSubs[0].monthlyAmountNzd).toBe(65)
    expect(createdSubs[0].billingCycleAnchorUnix).toBe(
      monthlyBillingSchedule('2026-12-15', '2027-06-30')!.billingCycleAnchorUnix,
    )
    expect(createdSubs[0].cancelAtUnix).toBe(
      monthlyBillingSchedule('2026-12-15', '2027-06-30')!.cancelAtUnix,
    )

    const savedSub = await store.getSaleSubscription(completed.value.sale.id)
    expect(savedSub?.stripeSubscriptionId).toBe('sub_test_monthly_1')
    expect(savedSub?.status).toBe('active')

    // Replay does not create a duplicate subscription.
    await recordWebhookEvent(
      {
        id: 'evt_checkout_1_replay',
        type: 'checkout.session.completed',
        data: {
          object: {
            id: 'cs_test_recurring_1',
            payment_status: 'paid',
            amount_total: 32500,
            currency: 'nzd',
            customer: 'cus_test_1',
            payment_intent: 'pi_test_1',
            metadata: { checkout_id: checkoutRow.id },
          },
        },
      },
      store,
      undefined,
      stripe,
    )
    expect(createdSubs).toHaveLength(1)

    // Invoice failure transitions subscription to past_due.
    const failedInv = await recordWebhookEvent(
      {
        id: 'evt_inv_fail',
        type: 'invoice.payment_failed',
        data: { object: { id: 'in_1', subscription: 'sub_test_monthly_1' } },
      },
      store,
    )
    expect(failedInv.ok).toBe(true)
    expect((await store.getSaleSubscription(completed.value.sale.id))?.status).toBe('past_due')

    // Scheduled end transitions to completed.
    const cancelAtUnix = monthlyBillingSchedule('2026-12-15', '2027-06-30')!.cancelAtUnix
    await recordWebhookEvent(
      {
        id: 'evt_sub_del',
        type: 'customer.subscription.deleted',
        data: {
          object: {
            id: 'sub_test_monthly_1',
            status: 'canceled',
            cancel_at: cancelAtUnix,
            ended_at: cancelAtUnix,
          },
        },
      },
      store,
    )
    expect((await store.getSaleSubscription(completed.value.sale.id))?.status).toBe('completed')
  })
})
