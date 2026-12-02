import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import {
  composeConfirmedName,
  kycNameMismatch,
  purchaseNameBlockReason,
  signatureMatchesAccount,
} from '../src/lib/nameConfirmation'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const REPO_ROOT = join(APP_ROOT, '..')
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

describe('Slice C — inline name confirmation', () => {
  it('trims and composes first/last into the document name', () => {
    expect(composeConfirmedName('  Aroha ', ' Williams  ')).toEqual({
      ok: true,
      value: 'Aroha Williams',
    })
    expect(composeConfirmedName('', 'Williams').ok).toBe(false)
    expect(composeConfirmedName('Aroha', ' ').ok).toBe(false)
  })

  it('requires confirmation and compares identity names without case drift', () => {
    expect(
      purchaseNameBlockReason({
        fullName: 'Aroha Williams',
        legalNameConfirmedAt: null,
        kycVerifiedName: null,
      }),
    ).toMatch(/confirm/i)
    expect(kycNameMismatch('Aroha Williams', 'AROHA  WILLIAMS')).toBe(false)
    expect(kycNameMismatch('Aroha Williams', 'Aroha Wilson')).toBe(true)
    expect(signatureMatchesAccount(' aroha williams ', 'Aroha Williams')).toBe(true)
  })

  it('defines the verified-name migration and atomic confirmation RPC', () => {
    const sql = readFileSync(join(REPO_ROOT, 'supabase', 'migrations', '00037_verified_name.sql'), 'utf8')
    expect(sql).toContain('kyc_verified_name text')
    expect(sql).toMatch(/confirm_account_name\(\s*p_first_name text,\s*p_last_name text\s*\)/)
    expect(sql).toContain('legal_name_confirmed_at = now()')
    expect(sql).toContain('lower(btrim(v_full_name)) = lower(btrim(v_verified_name))')
    expect(sql).toContain('grant execute on function public.confirm_account_name(text, text) to authenticated')
  })

  it('renders name confirmation inside verify and no longer redirects to the old page', () => {
    const journey = read('src/components/purchase/PurchaseJourney.tsx')
    const page = read('src/app/marketplace/[slug]/invest/page.tsx')
    const nameStep = read('src/components/purchase/NameConfirmation.tsx')
    expect(journey).toContain('NameConfirmation')
    expect(nameStep).toContain('Confirm legal name')
    expect(nameStep).toContain('disabled={isPending || !firstName.trim() || !lastName.trim()}')
    expect(page).not.toContain('/login/confirm-name')
    expect(page).toContain('account.legalNameConfirmedAt !== null')
  })

  it('opens the existing entry gate for an unauthenticated deep link', () => {
    const journey = read('src/components/purchase/PurchaseJourney.tsx')
    const nav = read('src/components/NavBar.tsx')
    expect(journey).toContain("'open-entry-gate'")
    expect(nav).toContain("'open-entry-gate'")
    expect(journey).toContain('window.dispatchEvent(new CustomEvent(\'open-entry-gate\'')
  })
})
