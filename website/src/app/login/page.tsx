import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { sanitizeReturnPath } from '../../lib/auth'
import { authOverlayPath } from '../../lib/authOverlay'

/**
 * `/login` is a compatibility route. Account entry is one global overlay over the
 * screen the visitor was already using, never a second page with its own chrome.
 */

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sign in — Evolution Stables',
  robots: { index: false },
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; mode?: string; notice?: string }>
}) {
  const params = await searchParams
  const returnPath = params.next ? sanitizeReturnPath(params.next) : '/'
  redirect(
    authOverlayPath(
      returnPath,
      params.mode === 'signup' ? 'signup' : 'signin',
      params.notice,
    ),
  )
}
