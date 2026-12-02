// Sprint 01, Slice A — auth and legal-name entry tests.
// Covers: legal-name validation (including control/markup characters), the
// sanitized return path, the Verify and Sign access decision, the 00034
// confirmation schema, and the source-level wiring of the guarded transition.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import {
  decideVerifyAccess,
  sanitizeReturnPath,
  validateLegalName,
  validateSignupInput,
} from '../src/lib/auth'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

describe('Slice A — legal-name validation', () => {
  it('accepts trimmed legal names and rejects empty or markup-bearing names', () => {
    const valid = validateLegalName('  Aroha Williams ')
    expect(valid.ok).toBe(true)
    if (valid.ok) expect(valid.value).toBe('Aroha Williams')

    expect(validateLegalName('  ').ok).toBe(false)
    expect(validateLegalName('A').ok).toBe(false)
    expect(validateLegalName('Aroha <b>Williams</b>').ok).toBe(false)
    expect(validateLegalName('Aroha & Williams').ok).toBe(true)
  })

  it('validates separate first and last names at signup', () => {
    const invalid = validateSignupInput({
      firstName: 'Aroha',
      lastName: '<script>',
      email: 'aroha@example.co.nz',
      password: 'password123',
    })
    expect(invalid.ok).toBe(false)
    if (!invalid.ok) expect(invalid.reason).toMatch(/markup/i)

    const valid = validateSignupInput({
      firstName: 'Aroha',
      lastName: 'Williams',
      email: 'Aroha@Example.co.nz',
      password: 'password123',
    })
    expect(valid.ok).toBe(true)
  })
})

describe('Slice A — return path and access decision', () => {
  it('accepts internal paths only, including backslash tricks', () => {
    expect(sanitizeReturnPath('/marketplace/mulan-the-brave/invest?view=verify&stake=1')).toBe(
      '/marketplace/mulan-the-brave/invest?view=verify&stake=1',
    )
    expect(sanitizeReturnPath('/marketplace\\evil')).toBe('/mystable')
    expect(sanitizeReturnPath('http://evil.example/phish')).toBe('/mystable')
    expect(sanitizeReturnPath(null)).toBe('/mystable')
  })

  it('gates Verify and Sign on session and confirmed legal name', () => {
    expect(decideVerifyAccess({ signedIn: false, hasConfirmedLegalName: false }).kind).toBe('login')
    expect(decideVerifyAccess({ signedIn: true, hasConfirmedLegalName: false }).kind).toBe(
      'confirm-name',
    )
    expect(decideVerifyAccess({ signedIn: true, hasConfirmedLegalName: true }).kind).toBe('open')
  })
})

describe('Slice A — 00034 legal-name confirmation schema', () => {
  const sql = read(join('..', 'supabase', 'migrations', '00034_legal_name_confirmation.sql'))
  const nameModelSql = read(join('..', 'supabase', 'migrations', '00036_account_names.sql'))

  it('adds the confirmation marker and the signed-in confirm RPC', () => {
    expect(sql).toContain('legal_name_confirmed_at timestamptz')
    expect(sql).toContain('confirm_account_legal_name(p_full_name text)')
    expect(sql).toContain('where id = auth.uid()')
    expect(sql).toContain(
      'grant execute on function public.confirm_account_legal_name(text) to authenticated',
    )
    expect(sql).toContain('revoke all on function public.confirm_account_legal_name(text)')
  })

  it('leaves every signup unconfirmed until the step-2 name action', () => {
    expect(nameModelSql).not.toContain('case when explicit_full_name is not null then now() else null end')
    expect(nameModelSql).toContain('legal_name_confirmed_at')
    expect(nameModelSql).toContain('null,')
  })

  it('bumps the verify-db schema gate with the migration', () => {
    const verifyDb = read(join('..', 'scripts', 'verify-db.sh'))
    expect(verifyDb).toContain('EXPECTED_SCHEMA="00038"')
  })
})

describe('Slice A — journey and guard wiring', () => {
  const journey = read('src/components/purchase/PurchaseJourney.tsx')
  const investPage = read(join('src/app/marketplace/[slug]/invest/page.tsx'))
  const actions = read('src/app/login/actions.ts')
  const callback = read('src/app/auth/callback/route.ts')
  const confirmName = read('src/app/login/confirm-name/page.tsx')

  it('keeps Verify and Sign session-controlled without a browser account id', () => {
    expect(actions).toContain("'use server'")
    expect(journey).toContain("label: 'Review and sign', onClick: handleReviewAndSign")
    expect(journey).toContain("open-entry-gate")
    expect(actions).toContain('decideVerifyAccess')
    expect(actions).not.toContain('test-account')
    expect(actions).not.toMatch(/accountId|account_id/)
  })

  it('deep-links past terms resolve the session and inline name projection', () => {
    expect(investPage).toContain('readAccountProfile')
    expect(investPage).toContain('legalNameConfirmedAt')
    expect(investPage).toContain('firstName')
    expect(investPage).toContain('kycVerifiedName')
    expect(investPage).not.toContain('/login/confirm-name')
    expect(callback).toContain('redirect(next)')
  })

  it('keeps the step-2 guard while entry signup returns to the origin', () => {
    expect(confirmName).toContain('legalNameConfirmedAt')
    expect(callback).not.toContain('/login/confirm-name')
    expect(actions).toContain('decideVerifyAccess')
  })

  it('sign-out keeps the stage and stake in the return path', () => {
    expect(journey).toContain('signOutAction')
    expect(journey).toContain('view=${view}&stake=${quote.stake}')
  })
})
