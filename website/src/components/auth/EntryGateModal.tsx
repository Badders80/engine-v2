'use client'

import { useEffect, useRef, useState } from 'react'

import ForgotPasswordForm from '../../app/login/ForgotPasswordForm'
import GoogleButton from '../../app/login/GoogleButton'
import LoginForm from '../../app/login/LoginForm'
import { AUTH_TEXT_LINK_CLASS } from '../../app/login/authFormStyles'

type EntryGateView = 'signin' | 'signup' | 'forgot'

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
      'Your name is captured here. Your ownership documents use the legal name you confirm in the purchase journey.',
  },
  forgot: {
    title: 'Reset your password',
    description: 'Enter the email address on your account and we will send a secure reset link.',
  },
}

export default function EntryGateModal({
  open,
  onClose,
  returnPath,
}: {
  open: boolean
  onClose: () => void
  returnPath: string
}) {
  const [view, setView] = useState<EntryGateView>('signin')
  const panelRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return

    setView('signin')
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusFrame = window.requestAnimationFrame(() => panelRef.current?.focus())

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
      window.cancelAnimationFrame(focusFrame)
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocusRef.current?.focus()
    }
  }, [onClose, open])

  if (!open) return null

  const copy = COPY[view]

  return (
    <div
      className="fixed inset-0 z-modal flex items-stretch justify-center bg-canvas/95 backdrop-blur-md sm:items-center sm:p-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={panelRef}
        id="entry-gate-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-gate-title"
        aria-describedby="entry-gate-description"
        tabIndex={-1}
        data-name-fields="firstName lastName"
        className="h-dvh w-full overflow-y-auto border-border bg-surface p-6 shadow-modal outline-none duration-modal-enter sm:h-auto sm:max-h-[calc(100dvh-4rem)] sm:max-w-lg sm:rounded-lg sm:border sm:p-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label-eyebrow text-gold">Investor Account</p>
            <h2 id="entry-gate-title" className="mt-3 text-section-heading leading-heading text-heading">
              {copy.title}
            </h2>
            <p id="entry-gate-description" className="mt-3 text-body-small text-ink">
              {copy.description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="label-action min-h-11 min-w-11 rounded-pill border border-border px-4 py-2 text-muted-foreground transition-colors duration-hover hover:border-edge hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            Close
          </button>
        </div>

        {view !== 'forgot' ? (
          <div className="mt-7 flex gap-2 border-b border-border pb-4" role="group" aria-label="Account mode">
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
            <span className="label-spec text-muted-foreground">or</span>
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
    </div>
  )
}
