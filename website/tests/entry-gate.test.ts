import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import { validateSignupInput } from '../src/lib/auth'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

describe('Slice B — entry gate contract', () => {
  it('creates an email signup without collecting a name and normalizes the email', () => {
    expect(
      validateSignupInput({
        email: 'Aroha@Example.co.nz',
        password: 'password123',
      }),
    ).toEqual({
      ok: true,
      value: {
        email: 'aroha@example.co.nz',
        password: 'password123',
      },
    })
  })

  it('opens one shared dialog from the anonymous Get Started action', () => {
    const nav = read('src/components/NavBar.tsx')
    expect(nav).toContain('EntryGateModal')
    expect(nav.match(/onClick=\{openEntryGate\}/g)).toHaveLength(2)
    expect(nav.match(/Get Started/g)).toHaveLength(2)
    expect(nav).toContain('aria-haspopup="dialog"')
    expect(nav).toContain("setEntryGateMode('signup')")
    expect(nav).toContain('initialView={entryGateMode}')
  })

  it('defines the accessible responsive entry gate', () => {
    const modal = read('src/components/auth/EntryGateModal.tsx')
    expect(modal).toContain('role="dialog"')
    expect(modal).toContain('aria-modal="true"')
    expect(modal).toContain("event.key === 'Escape'")
    expect(modal).toContain("event.key !== 'Tab'")
    const form = read('src/app/login/LoginForm.tsx')
    expect(form).not.toContain('name="firstName"')
    expect(form).not.toContain('name="lastName"')
    expect(modal).toContain('GoogleButton')
    expect(modal).toContain('ForgotPasswordForm')
    expect(modal).toContain('sm:max-w-md')
    expect(modal).toContain('h-dvh')
    expect(modal).toContain("initialView = 'signin'")
  })

  it('sends no name metadata and never confirms a legal name at signup', () => {
    const actions = read('src/app/login/actions.ts')
    expect(actions).not.toContain('first_name:')
    expect(actions).not.toContain('last_name:')
    expect(actions).not.toContain('full_name: checked.value.fullName')
    expect(actions).toContain('requestPasswordResetAction')
    expect(actions).toContain('updatePasswordAction')
  })

  it('returns Google signup to the origin without a signup-time name detour', () => {
    const callback = read('src/app/auth/callback/route.ts')
    expect(callback).toContain('redirect(next)')
    expect(callback).not.toContain('/login/confirm-name')
  })
})
