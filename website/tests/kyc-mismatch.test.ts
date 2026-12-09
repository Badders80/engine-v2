import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { purchaseNameBlockReason } from '../src/lib/nameConfirmation'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const REPO_ROOT = join(APP_ROOT, '..')
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

describe('KYC-first legal-name authority', () => {
  it('requires verified KYC and binds the signature to its legal name', () => {
    expect(
      purchaseNameBlockReason({
        kycStatus: 'pending',
        kycVerifiedName: null,
      }),
    ).toMatch(/identity/i)
    expect(
      purchaseNameBlockReason({
        kycStatus: 'verified',
        kycVerifiedName: null,
      }),
    ).toMatch(/legal name/i)
    expect(
      purchaseNameBlockReason({
        kycStatus: 'verified',
        kycVerifiedName: 'Alexander Baddeley',
        typedSignature: 'Alex Baddeley',
      }),
    ).toMatch(/signature/i)
    expect(
      purchaseNameBlockReason({
        kycStatus: 'verified',
        kycVerifiedName: 'Alexander Baddeley',
        typedSignature: 'Alexander Baddeley',
      }),
    ).toBeNull()
  })

  it('gates documents and checkout on the KYC legal name, not the identity proxy', () => {
    for (const route of [
      'src/app/api/purchase/documents/route.ts',
      'src/app/api/purchase/checkout/route.ts',
    ]) {
      const source = read(route)
      expect(source).toContain('kycStatus: account.kycStatus')
      expect(source).toContain('kycVerifiedName')
      expect(source).toContain('purchaseNameBlockReason')
    }
    const identity = read('src/app/api/purchase/identity/route.ts')
    expect(identity).not.toContain('purchaseNameBlockReason')
    expect(identity).not.toContain('acceptance:')
  })

  it('enforces the KYC legal name and signature inside the engine', () => {
    const purchase = readFileSync(join(REPO_ROOT, 'engine', 'src', 'lib', 'purchase.ts'), 'utf8')
    expect(purchase).toContain('verifiedLegalName')
    expect(purchase).toContain('signatureMatchesAccount')
    expect(purchase).toContain('identity verification did not return a legal name')
    expect(purchase).toContain('account: { fullName: legalName }')
  })

  it('records the verified identity name on the KYC webhook', () => {
    const store = readFileSync(join(REPO_ROOT, 'engine', 'src', 'lib', 'purchaseStore.ts'), 'utf8')
    expect(store).toContain('kycVerifiedName')
    expect(store).toContain('updateAccountKycStatus(id, kycStatus, kycVerifiedName)')
  })

  it('uses the safe screen renderer for the KYC-compiled documents', () => {
    const step3 = read('src/components/purchase/Step3Documents.tsx')
    const renderer = read('src/components/purchase/legalMarkdown.tsx')
    expect(step3).toContain("import { LegalMarkdown } from './legalMarkdown'")
    expect(renderer).not.toContain('dangerouslySetInnerHTML')
    expect(renderer).not.toContain('innerHTML')
  })
})
