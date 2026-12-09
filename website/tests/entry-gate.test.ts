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
    expect(nav).toContain("setEntryGateMode(detail.mode)")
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
    expect(modal).toContain('grid place-items-center')
    expect(modal).toContain('max-h-[calc(100dvh-2rem)]')
    expect(modal).toContain('max-w-[520px]')
    expect(modal).not.toContain('items-stretch')
    expect(modal).not.toContain('h-dvh')
    expect(modal).toContain("initialView = 'signin'")
  })

  it('renders the approved four-colour Google mark on the dark CTA', () => {
    const google = read('src/app/login/GoogleButton.tsx')
    expect(google).toContain('/brand/providers/google-g.svg')
    expect(google).toContain('Continue with Google')
    expect(google).toContain('bg-canvas')
    expect(google).toContain('text-heading')
  })

  it('drives the shared overlay from the current screen rather than a login page', () => {
    const nav = read('src/components/NavBar.tsx')
    const login = read('src/app/login/page.tsx')
    expect(nav).toContain('AuthOverlayUrlSync')
    expect(nav).toContain('parseAuthOverlayMode')
    expect(nav).toContain('withoutAuthOverlaySearch')
    expect(login).toContain('redirect(')
    expect(login).toContain('authOverlayPath(')
    expect(login).not.toContain('<LoginForm')
    expect(login).not.toContain('<GoogleButton')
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
