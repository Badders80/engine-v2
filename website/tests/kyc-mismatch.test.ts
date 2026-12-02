import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { kycNameMismatch, purchaseNameBlockReason } from '../src/lib/nameConfirmation'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const REPO_ROOT = join(APP_ROOT, '..')
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

describe('Slice C — KYC mismatch and server gates', () => {
  it('blocks a verified-name mismatch and a stale signature', () => {
    expect(kycNameMismatch('Aroha Williams', 'Aroha Wilson')).toBe(true)
    expect(
      purchaseNameBlockReason({
        fullName: 'Aroha Williams',
        legalNameConfirmedAt: '2026-12-03T00:00:00Z',
        kycVerifiedName: 'Aroha Wilson',
        typedSignature: 'Aroha Wilson',
      }),
    ).toMatch(/identity/i)
    expect(
      purchaseNameBlockReason({
        fullName: 'Aroha Williams',
        legalNameConfirmedAt: '2026-12-03T00:00:00Z',
        kycVerifiedName: 'Aroha Williams',
        typedSignature: 'Aroha Wilson',
      }),
    ).toMatch(/signature/i)
  })

  it('gates all website purchase proxies on confirmation, KYC name and signature', () => {
    for (const route of [
      'src/app/api/purchase/documents/route.ts',
      'src/app/api/purchase/identity/route.ts',
      'src/app/api/purchase/checkout/route.ts',
    ]) {
      const source = read(route)
      expect(source).toContain('legalNameConfirmedAt')
      expect(source).toContain('kycVerifiedName')
      expect(source).toContain('purchaseNameBlockReason')
    }
  })

  it('enforces the same name and signature rules inside the engine', () => {
    const purchase = readFileSync(join(REPO_ROOT, 'engine', 'src', 'lib', 'purchase.ts'), 'utf8')
    expect(purchase).toContain('signatureMatchesAccount')
    expect(purchase).toContain('kycVerifiedName')
    expect(purchase).toContain('verified_outputs')
    expect(purchase).toContain('identity verification name differs from the account name')
  })

  it('records the verified identity name on the KYC webhook', () => {
    const store = readFileSync(join(REPO_ROOT, 'engine', 'src', 'lib', 'purchaseStore.ts'), 'utf8')
    expect(store).toContain('kycVerifiedName')
    expect(store).toContain('updateAccountKycStatus(id, kycStatus, kycVerifiedName)')
  })
})
