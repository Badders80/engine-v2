import { describe, expect, it } from 'vitest'

import { toPostgrestBytea } from '../src/lib/purchaseStoreSupabase'

/**
 * Slice C sale-walk regression: a Node Buffer sent through supabase-js JSON
 * serialises as {"type":"Buffer","data":[...]} and PostgREST stores that JSON
 * text as the bytea value. The digest re-check then (correctly) refuses the
 * sale. Bytea must be sent as a \x-prefixed hex string.
 */
describe('toPostgrestBytea', () => {
  it('formats PDF bytes as a PostgREST hex bytea literal', () => {
    expect(toPostgrestBytea(Buffer.from('%PDF-1.4\n'))).toBe('\\x255044462d312e340a')
  })

  it('round-trips arbitrary binary bytes exactly', () => {
    const bytes = Buffer.from([0, 255, 1, 254, 37, 80, 68, 70])
    const hex = toPostgrestBytea(bytes).slice(2)
    expect(Buffer.from(hex, 'hex').equals(bytes)).toBe(true)
  })
})
