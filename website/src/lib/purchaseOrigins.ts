/**
 * The only authority for hosted purchase redirect origins.
 *
 * Stripe returns the buyer to this website after Identity and Checkout. Those
 * redirects must never be derived from an arbitrary browser URL or an
 * unvalidated forwarding header.
 */

export const WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV = 'WEBSITE_PURCHASE_ALLOWED_ORIGINS'

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_RETURN_PATH_LENGTH = 2048

/**
 * The purchase steps a hosted return may land on.
 *
 * A return that names a step must name one of these. The mobile route is the
 * full-screen journey; the desktop route reopens the purchase modal over the
 * horse page, so it must also carry `buy=1`.
 */
const PURCHASE_RETURN_VIEWS = new Set([
  'terms',
  'accept',
  'kyc',
  'kyc-pending',
  'kyc-verified',
  'kyc-failed',
  'pay',
  'payment-declined',
  'payment-cancelled',
  'confirming',
  'complete',
  'exception',
])

export class PurchaseOriginError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PurchaseOriginError'
  }
}

function canonicalHttpsOrigin(raw: string): string {
  if (raw === '' || raw !== raw.trim() || raw.includes('*')) {
    throw new PurchaseOriginError('purchase origins must be exact HTTPS origins')
  }

  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    throw new PurchaseOriginError(`purchase origin is malformed: ${raw}`)
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.username !== '' ||
    parsed.password !== '' ||
    parsed.pathname !== '/' ||
    parsed.search !== '' ||
    parsed.hash !== '' ||
    parsed.origin !== raw
  ) {
    throw new PurchaseOriginError(`purchase origin must be a canonical HTTPS origin: ${raw}`)
  }

  return parsed.origin
}

export function parsePurchaseAllowedOrigins(
  configured = process.env[WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV],
): Set<string> {
  if (configured === undefined) {
    throw new PurchaseOriginError(`${WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV} must be configured`)
  }

  const entries = configured.split(',').map((entry) => entry.trim())
  if (entries.length === 0 || entries.some((entry) => entry === '')) {
    throw new PurchaseOriginError(`${WEBSITE_PURCHASE_ALLOWED_ORIGINS_ENV} must contain exact origins`)
  }

  return new Set(entries.map(canonicalHttpsOrigin))
}

function canonicalRequestHost(raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined || raw === '' || raw !== raw.trim()) return null
  if (/[\s,/\\@?#]/.test(raw)) return null

  try {
    const parsed = new URL(`https://${raw}`)
    if (
      parsed.username !== '' ||
      parsed.password !== '' ||
      parsed.pathname !== '/' ||
      parsed.search !== '' ||
      parsed.hash !== ''
    ) {
      return null
    }
    return parsed.host.toLowerCase()
  } catch {
    return null
  }
}

export function resolvePurchaseOrigin(input: {
  host: string | null | undefined
  forwardedHost: string | null | undefined
  forwardedProto: string | null | undefined
  allowedOrigins?: Set<string>
}): string {
  const host = canonicalRequestHost(input.host)
  const forwardedHost = canonicalRequestHost(input.forwardedHost)
  const proto = input.forwardedProto?.trim().toLowerCase()

  if (host === null || forwardedHost === null || host !== forwardedHost) {
    throw new PurchaseOriginError('the request origin is missing, malformed or conflicting')
  }
  if (proto !== 'https') {
    throw new PurchaseOriginError('purchase redirects require an HTTPS request origin')
  }

  const origin = `https://${forwardedHost}`
  const allowed = input.allowedOrigins ?? parsePurchaseAllowedOrigins()
  if (!allowed.has(origin)) {
    throw new PurchaseOriginError('the request origin is not in the purchase allowlist')
  }
  return origin
}

export function resolvePurchaseReturnPath(raw: unknown, slug: string): string {
  if (!SLUG_PATTERN.test(slug)) {
    throw new PurchaseOriginError('the purchase slug is malformed')
  }
  if (typeof raw !== 'string' || raw === '' || raw !== raw.trim()) {
    throw new PurchaseOriginError('returnPath is required and must be relative')
  }
  if (raw.length > MAX_RETURN_PATH_LENGTH || raw.startsWith('//') || !raw.startsWith('/')) {
    throw new PurchaseOriginError('returnPath must be a safe relative website path')
  }
  if (/[\u0000-\u001f\u007f\\]/.test(raw) || /%2f|%5c/i.test(raw)) {
    throw new PurchaseOriginError('returnPath contains an unsafe authority sequence')
  }

  const base = 'https://purchase-return.invalid'
  let parsed: URL
  try {
    parsed = new URL(raw, base)
  } catch {
    throw new PurchaseOriginError('returnPath is malformed')
  }

  const mobilePath = `/marketplace/${slug}/invest`
  const desktopPath = `/marketplace/${slug}`
  const isMobile = parsed.pathname === mobilePath
  const isDesktop = parsed.pathname === desktopPath
  if (parsed.origin !== base || (!isMobile && !isDesktop) || parsed.hash !== '') {
    throw new PurchaseOriginError('returnPath is outside the expected purchase return')
  }

  const view = parsed.searchParams.get('view')
  if (view === null || !PURCHASE_RETURN_VIEWS.has(view)) {
    throw new PurchaseOriginError('returnPath must land on a known purchase step')
  }
  if (isDesktop && parsed.searchParams.get('buy') !== '1') {
    throw new PurchaseOriginError('the desktop purchase return must reopen the purchase modal')
  }

  return `${parsed.pathname}${parsed.search}`
}
