import type { EnginePurchaseQuote } from './engineClient'

export type PurchaseQuote = EnginePurchaseQuote & { refundSentence: string }

type PrewarmedQuote = {
  promise: Promise<PurchaseQuote>
  startedAt: number
}

export const PURCHASE_QUOTE_PREWARM_TTL_MS = 30_000

const prewarmedQuotes = new Map<string, PrewarmedQuote>()

async function fetchPurchaseQuote(dslId: string): Promise<PurchaseQuote> {
  const response = await fetch('/api/purchase/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dslId }),
    cache: 'no-store',
  })
  const data = (await response.json().catch(() => null)) as {
    ok?: boolean
    quote?: PurchaseQuote
  } | null
  if (!response.ok || data?.ok !== true || data.quote === undefined) {
    throw new Error(`the purchase quote prewarm failed (HTTP ${response.status})`)
  }
  return data.quote
}

/**
 * Warms the website proxy and engine quote route before the modal opens.
 * Requests are deduplicated by DSL id and consumed by PurchaseJourney.
 */
export function prewarmPurchaseQuote(dslId: string): Promise<PurchaseQuote> {
  const normalized = dslId.trim()
  if (normalized === '') return Promise.reject(new Error('dslId is required to prewarm a quote'))

  const current = prewarmedQuotes.get(normalized)
  if (current !== undefined && Date.now() - current.startedAt <= PURCHASE_QUOTE_PREWARM_TTL_MS) {
    return current.promise
  }

  const entry: PrewarmedQuote = {
    promise: fetchPurchaseQuote(normalized),
    startedAt: Date.now(),
  }
  prewarmedQuotes.set(normalized, entry)
  void entry.promise.catch(() => {
    if (prewarmedQuotes.get(normalized)?.promise === entry.promise) {
      prewarmedQuotes.delete(normalized)
    }
  })
  return entry.promise
}

/** Take the single-use prewarmed quote. Expired or missing entries return null. */
export function takePrewarmedPurchaseQuote(dslId: string): Promise<PurchaseQuote> | null {
  const normalized = dslId.trim()
  const current = prewarmedQuotes.get(normalized)
  if (current === undefined) return null
  prewarmedQuotes.delete(normalized)
  if (Date.now() - current.startedAt > PURCHASE_QUOTE_PREWARM_TTL_MS) return null
  return current.promise
}

export function resetPurchaseQuotePrewarmForTests(): void {
  prewarmedQuotes.clear()
}
