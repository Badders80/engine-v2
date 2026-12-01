export const WEBSITE_BUY_ENABLED_ENV = 'WEBSITE_BUY_ENABLED'
export const PURCHASE_DISABLED_STATUS = 503
export const PURCHASE_DISABLED_REASON = 'purchase is disabled in this environment'

/**
 * The server-owned purchase boundary. Missing, empty or malformed values fail
 * closed; only the exact string "true" enables purchasing.
 */
export function isPurchaseEnabled(
  value: string | undefined = process.env[WEBSITE_BUY_ENABLED_ENV],
): boolean {
  return value === 'true'
}

export function purchaseDisabledBody(): { ok: false; reason: string } {
  return { ok: false, reason: PURCHASE_DISABLED_REASON }
}
