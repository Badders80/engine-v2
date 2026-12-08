'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'

import { withPurchaseModal } from '../../lib/purchaseModal'
import { prewarmPurchaseQuote } from '../../lib/purchaseQuote'
import {
  viewFromSearch,
  type PurchasePreview,
  type PurchasePreviewState,
} from '../../lib/purchasePreview'
import { PurchaseJourney, type PurchaseAccountSummary } from './PurchaseJourney'

export type PurchaseModalEntry = {
  listingId: string
  preview: PurchasePreview
  heroUrl: string | null
}

/** The URL state the journey opens on: step, stake and settlement session. */
type JourneyParams = {
  view: PurchasePreviewState
  stake: number | undefined
  sessionId: string | undefined
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * Reads the journey state out of the URL.
 *
 * `view`, `stake` and `session_id` are the three parameters the later slices
 * redirect with, so the desktop modal and the mobile route open on the same
 * step. Values the URL does not carry fall back to the server-rendered ones.
 */
function journeyParamsFromSearch(search: string, fallback: JourneyParams): JourneyParams {
  const params = new URLSearchParams(search)
  const rawView = params.get('view')
  const rawStake = Number(params.get('stake'))
  const rawSession = params.get('session_id')
  return {
    view: rawView === null ? fallback.view : viewFromSearch(rawView),
    stake: Number.isFinite(rawStake) && rawStake > 0 ? rawStake : fallback.stake,
    sessionId: rawSession !== null && rawSession !== '' ? rawSession : fallback.sessionId,
  }
}

/**
 * The applied motion token decides how long the shell stays on screen.
 *
 * The duration is read back from the rendered shell, never written by hand, so
 * the exit matches `duration-modal-exit` exactly (and collapses to zero when
 * reduced motion is on).
 */
function transitionDurationMs(element: HTMLElement | null): number {
  if (element === null) return 0
  const first = window.getComputedStyle(element).transitionDuration.split(',')[0]?.trim() ?? ''
  if (first.endsWith('ms')) return Number.parseFloat(first) || 0
  return (Number.parseFloat(first) || 0) * 1000
}

export function PurchaseModalTrigger({
  listingId,
  label,
  mobileHref,
  signedIn,
  className,
}: {
  listingId: string
  label: string
  mobileHref?: string
  signedIn: boolean
  className: string
}) {
  const router = useRouter()
  const prewarmQuote = useCallback(() => {
    void prewarmPurchaseQuote(listingId).catch(() => {
      // PurchaseJourney keeps its ordinary loading/error path if prewarming misses.
    })
  }, [listingId])

  useEffect(() => {
    prewarmQuote()
  }, [prewarmQuote])

  return (
    <button
      type="button"
      data-purchase-trigger={listingId}
      onPointerEnter={prewarmQuote}
      onPointerDown={prewarmQuote}
      onFocus={prewarmQuote}
      onClick={() => {
        if (mobileHref && window.matchMedia('(max-width: 1023px)').matches) {
          if (!signedIn) {
            // Unsigned buyers authenticate inline, then come straight back to
            // Step 1 on the same horse with the view and stake intact.
            window.dispatchEvent(
              new CustomEvent('open-entry-gate', {
                detail: { returnPath: mobileHref, mode: 'signin' },
              }),
            )
            return
          }
          router.push(mobileHref)
          return
        }
        window.dispatchEvent(
          new CustomEvent('open-purchase-modal', { detail: { listingId } }),
        )
      }}
      className={className}
    >
      {label}
      <span aria-hidden="true">→</span>
    </button>
  )
}

export function PurchaseModalHost({
  entries,
  signedIn,
  accountSummary,
  initialOpen = false,
  initialListingId,
  initialView,
  initialStake,
  initialSessionId,
}: {
  entries: PurchaseModalEntry[]
  signedIn: boolean
  accountSummary: PurchaseAccountSummary | null
  initialOpen?: boolean
  initialListingId?: string
  initialView?: PurchasePreviewState
  initialStake?: number
  initialSessionId?: string
}) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [selectedListingId, setSelectedListingId] = useState(
    initialListingId ?? entries[0]?.listingId ?? '',
  )
  const serverParamsRef = useRef<JourneyParams>({
    view: initialView ?? 'terms',
    stake: initialStake,
    sessionId: initialSessionId,
  })
  const [journeyParams, setJourneyParams] = useState<JourneyParams>(serverParamsRef.current)
  const panelRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const openedByHistoryRef = useRef(false)
  const closeTimerRef = useRef<number | null>(null)
  const selected = entries.find((entry) => entry.listingId === selectedListingId) ?? entries[0]

  const askForEntryGate = useCallback(() => {
    const next = `${window.location.pathname}${withPurchaseModal(window.location.search, true)}`
    window.dispatchEvent(
      new CustomEvent('open-entry-gate', { detail: { returnPath: next, mode: 'signin' } }),
    )
  }, [])

  const openPurchaseModal = useCallback(
    (listingId: string) => {
      if (!signedIn) {
        askForEntryGate()
        return
      }
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      setJourneyParams(journeyParamsFromSearch(window.location.search, serverParamsRef.current))
      setClosing(false)
      setSelectedListingId(listingId)
      setOpen(true)
      const alreadyOpen = new URLSearchParams(window.location.search).get('buy') === '1'
      if (!alreadyOpen) {
        const search = withPurchaseModal(window.location.search, true)
        openedByHistoryRef.current = true
        window.history.pushState(
          window.history.state,
          '',
          `${window.location.pathname}${search}${window.location.hash}`,
        )
      }
    },
    [askForEntryGate, signedIn],
  )

  const requestClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setClosing(true)
    if (new URLSearchParams(window.location.search).get('buy') === '1') {
      if (openedByHistoryRef.current) {
        openedByHistoryRef.current = false
        window.history.back()
      } else {
        const search = withPurchaseModal(window.location.search, false)
        window.history.replaceState(
          window.history.state,
          '',
          `${window.location.pathname}${search}${window.location.hash}`,
        )
      }
    }
    window.requestAnimationFrame(() => {
      closeTimerRef.current = window.setTimeout(() => {
        setOpen(false)
        setClosing(false)
        closeTimerRef.current = null
      }, transitionDurationMs(panelRef.current))
    })
  }, [])

  useEffect(() => {
    function handleOpen(event: Event) {
      const listingId = (event as CustomEvent<{ listingId?: unknown }>).detail?.listingId
      if (typeof listingId === 'string' && entries.some((entry) => entry.listingId === listingId)) {
        openPurchaseModal(listingId)
      }
    }
    window.addEventListener('open-purchase-modal', handleOpen)
    return () => window.removeEventListener('open-purchase-modal', handleOpen)
  }, [entries, openPurchaseModal])

  useEffect(() => {
    if (!initialOpen || !signedIn || entries.length === 0) return
    setSelectedListingId(initialListingId ?? entries[0].listingId)
    openPurchaseModal(initialListingId ?? entries[0].listingId)
  }, [entries, initialListingId, initialOpen, signedIn, openPurchaseModal])

  useEffect(() => {
    function handlePopState() {
      const wantsOpen = new URLSearchParams(window.location.search).get('buy') === '1'
      if (wantsOpen && signedIn) {
        setSelectedListingId((current) => current || initialListingId || entries[0]?.listingId || '')
        openPurchaseModal(initialListingId ?? entries[0].listingId)
      } else {
        openedByHistoryRef.current = false
        setOpen(false)
        setClosing(false)
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [entries, initialListingId, signedIn, openPurchaseModal])

  useEffect(() => {
    if (!open) return
    const pageContent = document.getElementById('horse-page-content')
    pageContent?.setAttribute('inert', '')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = window.requestAnimationFrame(() => panelRef.current?.focus())

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        requestClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.getClientRects().length > 0)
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
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', handleKeyDown)
      pageContent?.removeAttribute('inert')
      document.body.style.overflow = previousOverflow
      const fallback = selected
        ? document.querySelector<HTMLElement>(`[data-purchase-trigger="${selected.listingId}"]`)
        : null
      const restoreTarget = previousFocusRef.current ?? fallback
      previousFocusRef.current = null
      window.requestAnimationFrame(() => {
        if (!document.querySelector('[role="dialog"]')) restoreTarget?.focus()
      })
    }
  }, [open, requestClose, selected])

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current)
    }
  }, [])

  if (!open || !selected || typeof document === 'undefined') return null

  return createPortal(
    <div
      className="fixed inset-0 z-modal flex items-stretch justify-center bg-canvas/95 backdrop-blur-md sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Complete your investment"
        tabIndex={-1}
        className={[
          'flex h-dvh w-full flex-col overflow-hidden border-border bg-surface outline-none transition ease-modal',
          'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge',
          'sm:h-[calc(100dvh-3rem)] sm:max-w-[512px] sm:rounded-lg sm:border',
          'shadow-[var(--shadow-panel),var(--shadow-bevel)]',
          closing
            ? 'translate-y-2 opacity-0 duration-modal-exit'
            : 'duration-modal-enter starting:opacity-0 starting:translate-y-2',
        ].join(' ')}
      >
        <PurchaseJourney
          preview={selected.preview}
          heroUrl={selected.heroUrl}
          initialView={journeyParams.view}
          initialStakeValue={journeyParams.stake}
          initialSessionId={journeyParams.sessionId}
          signedIn={signedIn}
          accountSummary={accountSummary}
          previewMode={false}
          presentation="modal"
          onRequestClose={requestClose}
        />
      </div>
    </div>,
    document.body,
  )
}
