/**
 * Beat timing utilities — legacy port from purchase-flow-modal.tsx
 *
 * Every step transition must paint + hold for MIN_BEAT_MS so the beat is readable,
 * not a flash. Stripe redirects get REDIRECT_GRACE_MS before showing retry gate.
 */

export const MIN_BEAT_MS = 1400
export const REDIRECT_GRACE_MS = 8000

// Beat states - renamed to avoid collision with status vocabulary (active/pending/settled)
const BEAT_STATES = ['gate', 'idle', 'awaiting', 'redirecting', 'error'] as const
export type Beat = (typeof BEAT_STATES)[number]

// Ensure BEAT_STATES is not flagged as unused (used as type)
void BEAT_STATES

/** Yield two frames so the beat is committed to the DOM before the next await. */
export async function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame !== 'function') {
      setTimeout(resolve, 0)
      return
    }
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })
}

/** Show a beat: paint it, then hold it long enough to actually be read. */
export async function holdBeat(startedAt: number): Promise<void> {
  await nextPaint()
  const elapsed = Date.now() - startedAt
  if (elapsed < MIN_BEAT_MS) {
    await new Promise((resolve) => setTimeout(resolve, MIN_BEAT_MS - elapsed))
  }
}