import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  readMyStable: vi.fn(),
  getUser: vi.fn(),
}))

vi.mock('@/lib/mystable', () => ({ readMyStable: mocks.readMyStable }))
vi.mock('@/utils/supabase/server', () => ({
  createSupabaseServerClient: async () => ({
    auth: { getUser: mocks.getUser },
  }),
}))

import { GET as getStatus } from '../src/app/api/purchase/status/route'

const originalBuyEnabled = process.env.WEBSITE_BUY_ENABLED

function statusRequest(sessionId?: string): Request {
  const url = sessionId === undefined
    ? 'https://money-preview.example.test/api/purchase/status'
    : `https://money-preview.example.test/api/purchase/status?session_id=${encodeURIComponent(sessionId)}`
  return new Request(url)
}

const SALE = {
  id: 'sale-1',
  contractId: 'ES-DSL-2026-900018',
  stake: 0.5,
  amount: 500,
  pdsHash: 'sha256:pds',
  saHash: 'sha256:sa',
  executedPackPdfHash: 'sha256:pack',
  createdAt: '2026-12-07T00:00:00.000Z',
  stripeSessionId: 'cs_test',
}

beforeEach(() => {
  process.env.WEBSITE_BUY_ENABLED = 'true'
  mocks.getUser.mockResolvedValue({ data: { user: { id: 'auth-user-1' } } })
  mocks.readMyStable.mockResolvedValue({
    account: { id: 'account-1' },
    sales: [],
    pendingSessionId: 'cs_test',
    pendingNotice: 'Payment confirmation is pending from Stripe.',
  })
})

afterEach(() => {
  vi.clearAllMocks()
  if (originalBuyEnabled === undefined) delete process.env.WEBSITE_BUY_ENABLED
  else process.env.WEBSITE_BUY_ENABLED = originalBuyEnabled
})

describe('purchase status read', () => {
  it('requires a session id', async () => {
    const response = await getStatus(statusRequest())
    expect(response.status).toBe(400)
    expect(mocks.readMyStable).not.toHaveBeenCalled()
  })

  it('requires a signed-in investor', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null } })
    const response = await getStatus(statusRequest('cs_test'))
    expect(response.status).toBe(401)
    expect(mocks.readMyStable).not.toHaveBeenCalled()
  })

  it('reports a session with no sale row as settling and never as owned', async () => {
    const response = await getStatus(statusRequest('cs_test'))
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.ok).toBe(true)
    expect(body.state).toBe('settling')
    expect(body.sale).toBeNull()
    expect(body.pendingNotice).toBeTruthy()
  })

  it('reports the ownership record once the sale row exists', async () => {
    mocks.readMyStable.mockResolvedValue({
      account: { id: 'account-1' },
      sales: [SALE],
      pendingSessionId: null,
      pendingNotice: null,
    })
    const response = await getStatus(statusRequest('cs_test'))
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.state).toBe('complete')
    expect(body.sale.contractId).toBe(SALE.contractId)
    expect(body.sale.executedPackPdfHash).toBe(SALE.executedPackPdfHash)
  })

  it('reads the settlement only through readMyStable', async () => {
    await getStatus(statusRequest('cs_test'))
    expect(mocks.readMyStable).toHaveBeenCalledTimes(1)
    expect(mocks.readMyStable.mock.calls[0][0]).toMatchObject({ checkoutSessionId: 'cs_test' })
  })
})
