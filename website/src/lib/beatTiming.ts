/**
 * Redirect timing.
 *
 * The artificial step hold is retired (DESIGN.md Rule 24): a conversion step is
 * never gated behind a minimum elapsed-time timer, and the readable beat comes
 * from the entrance transition instead.
 *
 * What remains is the one honest use of a clock. If the browser has not left
 * for Stripe Checkout within REDIRECT_GRACE_MS, the journey surfaces a retry
 * surface instead of spinning forever. It never delays a normal transition.
 */
export const REDIRECT_GRACE_MS = 8000
