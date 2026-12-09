import { describe, expect, it } from 'vitest'

import {
  authOverlayPath,
  parseAuthOverlayMode,
  withoutAuthOverlaySearch,
} from '../src/lib/authOverlay'

describe('global auth overlay URL contract', () => {
  it('accepts only sign-in and sign-up overlay modes', () => {
    expect(parseAuthOverlayMode('signin')).toBe('signin')
    expect(parseAuthOverlayMode('signup')).toBe('signup')
    expect(parseAuthOverlayMode('forgot')).toBeNull()
    expect(parseAuthOverlayMode(null)).toBeNull()
  })

  it('keeps the underlying screen and its non-auth query intact', () => {
    expect(authOverlayPath('/marketplace/mulan-the-brave?buy=1', 'signin')).toBe(
      '/marketplace/mulan-the-brave?buy=1&auth=signin',
    )
    expect(authOverlayPath('/mystable', 'signup', 'signed-out')).toBe(
      '/mystable?auth=signup&notice=signed-out',
    )
    expect(authOverlayPath('/login?next=%2Fmystable', 'signin')).toBe('/?auth=signin')
  })

  it('removes auth-only state when the overlay closes', () => {
    expect(
      withoutAuthOverlaySearch('?stake=1&auth=signin&notice=google-unavailable&buy=1'),
    ).toBe('?stake=1&buy=1')
    expect(withoutAuthOverlaySearch('')).toBe('')
  })
})
