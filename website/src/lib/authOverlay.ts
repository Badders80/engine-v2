export type AuthOverlayMode = 'signin' | 'signup'

const AUTH_ONLY_PARAMS = ['auth', 'notice', 'error', 'debug'] as const

export function parseAuthOverlayMode(value: string | null | undefined): AuthOverlayMode | null {
  return value === 'signin' || value === 'signup' ? value : null
}

/** Removes transient auth state without disturbing the screen's own query. */
export function withoutAuthOverlaySearch(search: string): string {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  for (const key of AUTH_ONLY_PARAMS) params.delete(key)
  const next = params.toString()
  return next ? `?${next}` : ''
}

/** Returns to the underlying screen with the global account overlay requested. */
export function authOverlayPath(
  next: string,
  mode: AuthOverlayMode,
  notice?: string | null,
): string {
  const safePath = next.startsWith('/') && !next.startsWith('//') ? next : '/mystable'
  const target = new URL(safePath, 'https://evolutionstables.invalid')

  if (target.pathname === '/login' || target.pathname.startsWith('/login/')) {
    target.pathname = '/'
    target.search = ''
  }

  const params = new URLSearchParams(withoutAuthOverlaySearch(target.search))
  params.set('auth', mode)
  if (notice) params.set('notice', notice)

  return `${target.pathname}${params.size > 0 ? `?${params.toString()}` : ''}${target.hash}`
}
