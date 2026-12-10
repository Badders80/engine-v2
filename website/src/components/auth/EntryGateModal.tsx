'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import ForgotPasswordForm from '../../app/login/ForgotPasswordForm'
import GoogleButton from '../../app/login/GoogleButton'
import LoginForm from '../../app/login/LoginForm'
import { AUTH_TEXT_LINK_CLASS } from '../../app/login/authFormStyles'
import { resolveAuthNotice } from '../../lib/auth'

export type EntryGateView = 'signin' | 'signup' | 'forgot'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

const COPY: Record<EntryGateView, { title: string; description: string }> = {
  signin: {
    title: 'Investor sign in',
    description: 'Open your account with Google or email, then return to the page you were reading.',
  },
  signup: {
    title: 'Create your account',
    description:
      'Create an account with email or Google. Your legal name comes from identity verification before ownership documents are issued.',
  },
  forgot: {
    title: 'Reset your password',
    description: 'Enter the email address on your account and we will send a secure reset link.',
  },
}

function firstFieldFor(view: EntryGateView): string {
  if (view === 'signup') return '#entry-signup-email'
  if (view === 'forgot') return '#entry-forgot-email'
  return '#entry-signin-email'
}

export default function EntryGateModal({
  open,
  onClose,
  returnPath,
  initialView = 'signin',
  initialNotice = null,
}: {
  open: boolean
  onClose: () => void
  returnPath: string
  initialView?: Exclude<EntryGateView, 'forgot'>
  initialNotice?: string | null
}) {
  const [view, setView] = useState<EntryGateView>('signin')
  const panelRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return

    setView(initialView)
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return

      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
      if (focusable.length === 0) {
        event.preventDefault()
        panelRef.current.focus()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      const trigger = previousFocusRef.current
      window.requestAnimationFrame(() => {
        if (trigger?.isConnected) trigger.focus()
      })
    }
  }, [initialView, onClose, open])

  useEffect(() => {
    if (!open) return

    const focusFrame = window.requestAnimationFrame(() => {
      const field = panelRef.current?.querySelector<HTMLElement>(firstFieldFor(view))
      ;(field ?? panelRef.current)?.focus()
    })
    return () => window.cancelAnimationFrame(focusFrame)
  }, [open, view])

  if (!open) return null

  const copy = COPY[view]
  const authNotice = resolveAuthNotice(initialNotice)

  return createPortal(
    <div
      className="fixed inset-0 z-modal grid place-items-center overflow-y-auto bg-canvas/80 p-4 backdrop-blur-md sm:p-8"
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onClose()
      }}
    >
      <div
        ref={panelRef}
        id="entry-gate-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Sign in or create an account"
        aria-describedby="entry-gate-description"
        tabIndex={-1}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-[520px] overflow-y-auto rounded-3xl border border-border bg-surface/95 p-6 shadow-modal outline-none backdrop-blur-md duration-modal-enter sm:p-10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close account dialog"
          className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-pill border border-border bg-surface/80 text-heading transition-colors duration-hover hover:border-edge hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
        >
          <span aria-hidden="true" className="text-lg leading-none">×</span>
        </button>

        <div className="pr-10 text-center">
          <p className="label-eyebrow text-gold">Investor Account</p>
          <h2 id="entry-gate-title" className="mt-3 text-section-heading leading-heading text-heading">
            {copy.title}
          </h2>
          <p id="entry-gate-description" className="mt-3 text-body-small text-ink">
            {copy.description}
          </p>
        </div>

        {authNotice ? (
          <div
            role={authNotice.tone === 'alert' ? 'alert' : 'status'}
            className={`mt-6 rounded-sm border px-4 py-3 ${
              authNotice.tone === 'alert'
                ? 'border-destructive/40 bg-destructive/10'
                : 'border-border bg-raised'
            }`}
          >
            <p
              className={`text-body-small font-medium ${
                authNotice.tone === 'alert' ? 'text-destructive' : 'text-heading'
              }`}
            >
              {authNotice.message}
            </p>
          </div>
        ) : null}

        {view !== 'forgot' ? (
          <div className="mt-7 flex justify-center gap-2 border-b border-border pb-4" role="group" aria-label="Account mode">
            <button
              type="button"
              aria-pressed={view === 'signin'}
              onClick={() => setView('signin')}
              className={`label-action min-h-11 rounded-pill px-4 ${
                view === 'signin'
                  ? 'border border-border bg-raised text-heading'
                  : 'text-muted-foreground hover:text-heading'
              } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge`}
            >
              Sign in
            </button>
            <button
              type="button"
              aria-pressed={view === 'signup'}
              onClick={() => setView('signup')}
              className={`label-action min-h-11 rounded-pill px-4 ${
                view === 'signup'
                  ? 'border border-border bg-raised text-heading'
                  : 'text-muted-foreground hover:text-heading'
              } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge`}
            >
              Create account
            </button>
          </div>
        ) : null}

        {view !== 'forgot' ? <div className="mt-6"><GoogleButton returnPath={returnPath} /></div> : null}

        {view !== 'forgot' ? (
          <div className="my-6 flex items-center gap-4" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />
            <span className="label-eyebrow text-muted-foreground">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>
        ) : null}

        {view === 'signin' ? (
          <>
            <LoginForm returnPath={returnPath} mode="signin" idPrefix="entry-signin" />
            <button type="button" onClick={() => setView('forgot')} className={`mt-5 ${AUTH_TEXT_LINK_CLASS}`}>
              Forgot password?
            </button>
            <p className="mt-6 border-t border-border pt-5 text-body-small text-ink">
              Need an account?{' '}
              <button type="button" onClick={() => setView('signup')} className={AUTH_TEXT_LINK_CLASS}>
                Create one
              </button>
            </p>
          </>
        ) : null}

        {view === 'signup' ? (
          <>
            <LoginForm returnPath={returnPath} mode="signup" idPrefix="entry-signup" />
            <p className="mt-6 border-t border-border pt-5 text-body-small text-ink">
              Already have an account?{' '}
              <button type="button" onClick={() => setView('signin')} className={AUTH_TEXT_LINK_CLASS}>
                Sign in
              </button>
            </p>
          </>
        ) : null}

        {view === 'forgot' ? (
          <>
            <ForgotPasswordForm idPrefix="entry-forgot" />
            <button
              type="button"
              onClick={() => setView('signin')}
              className={`mt-6 min-h-11 ${AUTH_TEXT_LINK_CLASS}`}
            >
              Back to sign in
            </button>
          </>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
