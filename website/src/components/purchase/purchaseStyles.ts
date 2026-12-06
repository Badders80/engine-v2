/**
 * The purchase surface's shared button treatments.
 *
 * Both live here so the journey shell and the extracted step views cannot drift
 * apart: the primary is white solid, the secondary is the outline variant.
 */

export const ACTION_CLASS =
  'label-action inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-heading px-6 py-3 text-on-light transition-colors duration-hover hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'

export const SECONDARY_CLASS =
  'label-action inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-border/60 px-5 py-3 text-heading transition-colors duration-hover hover:border-heading/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge disabled:cursor-not-allowed disabled:opacity-45'
