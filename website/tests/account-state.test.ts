import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

import {
  resolveAccountFirstName,
  resolveAccountWelcomeLabel,
} from '../src/lib/accountDisplayName'
import { authFailureMessage, resolveAuthNotice } from '../src/lib/auth'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

describe('Slice D — signed-in account state', () => {
  it('projects first_name before the first full-name token and never falls back to email', () => {
    expect(
      resolveAccountFirstName({ firstName: ' Aroha ', fullName: 'Aroha Williams' }),
    ).toBe('Aroha')
    expect(
      resolveAccountFirstName({ firstName: ' ', fullName: '  Aroha   Williams ' }),
    ).toBe('Aroha')
    expect(
      resolveAccountFirstName({ firstName: '', fullName: '   ' }),
    ).toBeNull()
    expect(resolveAccountFirstName(null)).toBeNull()

    const helper = read('src/lib/accountDisplayName.ts')
    expect(helper).not.toContain('.email')
  })

  it('uses a neutral MyStable welcome when signup produced no display name', () => {
    expect(resolveAccountWelcomeLabel({ firstName: ' Aroha ', fullName: '' })).toBe(
      'Welcome, Aroha',
    )
    expect(resolveAccountWelcomeLabel({ firstName: '', fullName: ' Aroha Williams ' })).toBe(
      'Welcome, Aroha',
    )
    expect(resolveAccountWelcomeLabel({ firstName: '', fullName: '   ' })).toBe('Welcome')

    const page = read('src/app/mystable/page.tsx')
    expect(page).toContain('resolveAccountFirstName')
    expect(page).toContain("accountDisplayName ?? 'Investor'")
  })

  it('resolves the server session and renders Hi plus Sign Out in both navigation surfaces', () => {
    const wrapper = read('src/components/AccountNavBar.tsx')
    const nav = read('src/components/NavBar.tsx')
    const layout = read('src/app/layout.tsx')

    expect(wrapper).toContain('createSupabaseServerClient')
    expect(wrapper).toContain("supabase.auth.getUser()")
    expect(wrapper).toContain('readAccountProfile')
    expect(wrapper).toContain('resolveAccountFirstName')
    expect(wrapper).not.toContain('.email')
    expect(layout).toContain('AccountNavBar')
    expect(nav).toContain('signOutAction')
    expect(nav).toContain('Hi, ${firstName}')
    expect(nav.match(/>\s*Sign Out\s*</g)).toHaveLength(2)
    expect(nav).toContain('Get Started')
  })
})

describe('Slice D — account dialog contract', () => {
  it('portals the dialog, closes by Escape, backdrop and top-right X, and focuses the first field', () => {
    const modal = read('src/components/auth/EntryGateModal.tsx')
    const form = read('src/app/login/LoginForm.tsx')

    expect(modal).toContain('createPortal')
    expect(modal).toContain('document.body')
    expect(modal).toContain('aria-label="Sign in or create an account"')
    expect(modal).toContain('aria-label="Close account dialog"')
    expect(modal).toContain("event.key === 'Escape'")
    expect(modal).toContain('event.target !== event.currentTarget')
    expect(modal).toContain("view === 'signup') return '#entry-signup-email'")
    expect(modal).toContain("return '#entry-signin-email'")
    expect(modal).toContain('const trigger = previousFocusRef.current')
    expect(modal).toContain('if (trigger?.isConnected) trigger.focus()')
    expect(modal).toContain('window.requestAnimationFrame')
    expect(modal).not.toContain('autoFocus')
    expect(form).toContain('value={values.email}')
    expect(form).not.toContain('value={values.firstName}')
  })

  it('keeps the originating next path through email and Google auth', () => {
    const form = read('src/app/login/LoginForm.tsx')
    const google = read('src/app/login/GoogleButton.tsx')
    const actions = read('src/app/login/actions.ts')
    const callback = read('src/app/auth/callback/route.ts')

    expect(form).toContain('name="next" value={returnPath}')
    expect(google).toContain('name="next" value={returnPath}')
    expect(actions).toContain('redirect(next)')
    expect(callback).toContain('redirect(next)')
  })
})

describe('Slice D — auth error copy', () => {
  it('distinguishes invalid credentials, unconfirmed email, rate limits and service failure', () => {
    expect(
      authFailureMessage({ code: 'invalid_credentials', message: 'Invalid login credentials' }, 'signin'),
    ).toBe('Email or password is incorrect.')
    expect(
      authFailureMessage({ code: 'email_not_confirmed', message: 'Email not confirmed' }, 'signin'),
    ).toMatch(/Confirm your email/)
    expect(
      authFailureMessage({ code: 'over_request_rate_limit', message: 'Too many requests' }, 'signin'),
    ).toMatch(/Too many attempts/)
    expect(
      authFailureMessage({ status: 503, message: 'Service unavailable' }, 'signin'),
    ).toMatch(/temporarily unavailable/)
    expect(
      authFailureMessage({ code: 'user_already_exists', message: 'User already registered' }, 'signup'),
    ).toMatch(/already exists/)
  })

  it('distinguishes cancelled and unavailable Google sign-in', () => {
    expect(authFailureMessage({ code: 'access_denied' }, 'oauth')).toMatch(/cancelled/)
    expect(authFailureMessage({ code: 'provider_disabled' }, 'oauth')).toMatch(/not available/)
    expect(resolveAuthNotice('google-cancelled')?.tone).toBe('alert')
    expect(resolveAuthNotice('google-unavailable')?.message).toMatch(/not available/)
    expect(resolveAuthNotice('signed-out')?.tone).toBe('status')
    expect(resolveAuthNotice(null)).toBeNull()

    const callback = read('src/app/auth/callback/route.ts')
    const actions = read('src/app/login/actions.ts')
    expect(callback).toContain("oauthError === 'access_denied' ? 'google-cancelled' : 'google-unavailable'")
    expect(actions).toContain("authFailureMessage(error, 'signin')")
    expect(actions).toContain("authFailureMessage(error, 'signup')")
  })
})
