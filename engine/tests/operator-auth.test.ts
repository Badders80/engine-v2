import { describe, expect, it } from 'vitest'

import { verifyOperatorAuthorization } from '../src/lib/operatorAuth'

function basic(user: string, password: string): string {
  return `Basic ${Buffer.from(`${user}:${password}`, 'utf8').toString('base64')}`
}

describe('operator HTTP Basic auth', () => {
  it('accepts the configured credentials', async () => {
    await expect(verifyOperatorAuthorization(basic('evo', 'correct'), 'evo', 'correct')).resolves.toBe(true)
  })

  it('refuses a wrong user or password', async () => {
    await expect(verifyOperatorAuthorization(basic('other', 'correct'), 'evo', 'correct')).resolves.toBe(false)
    await expect(verifyOperatorAuthorization(basic('evo', 'wrong'), 'evo', 'correct')).resolves.toBe(false)
  })

  it('fails closed for missing configuration or a malformed header', async () => {
    await expect(verifyOperatorAuthorization(basic('evo', 'correct'), '', 'correct')).resolves.toBe(false)
    await expect(verifyOperatorAuthorization(basic('evo', 'correct'), 'evo', '')).resolves.toBe(false)
    await expect(verifyOperatorAuthorization('Basic !!!', 'evo', 'correct')).resolves.toBe(false)
    await expect(verifyOperatorAuthorization(null, 'evo', 'correct')).resolves.toBe(false)
  })
})
