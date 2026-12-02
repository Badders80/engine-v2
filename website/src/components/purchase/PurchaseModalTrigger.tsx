'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { withPurchaseModal } from '../../lib/purchaseModal'
import type { PurchasePreview } from '../../lib/purchasePreview'
import {
  PurchaseJourney,
  type PurchaseAccountSummary,
} from './PurchaseJourney'

export type PurchaseModalEntry = {
  listingId: string
  preview: PurchasePreview
  heroUrl: string | null
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export function PurchaseModalTrigger({
  listingId,
  label,
  className,
}: {
  listingId: string
  label: string
  className: string
}) {
  return (
    <button
      type="button"
      data-purchase-trigger={listingId}
      onClick={() => {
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
}: {
  entries: PurchaseModalEntry[]
  signedIn: boolean
  accountSummary: PurchaseAccountSummary | null
  initialOpen?: boolean
  initialListingId?: string
}) {
  const [open, setOpen] = useState(false)
  const [selectedListingId, setSelectedListingId] = useState(
    initialListingId ?? entries[0]?.listingId ?? '',
  )
  const panelRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const openedByHistoryRef = useRef(false)
  const selected = entries.find((entry) => entry.listingId === selectedListingId) ?? entries[0]

  function askForEntryGate() {
    const next = `${window.location.pathname}${withPurchaseModal(window.location.search, true)}`
    window.dispatchEvent(new CustomEvent('open-entry-gate', { detail: { returnPath: next } }))
  }

  function openPurchaseModal(listingId: string) {
    if (!signedIn) {
      askForEntryGate()
      return
    }
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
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
  }

  function requestClose() {
    setOpen(false)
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
  }

  useEffect(() => {
    function handleOpen(event: Event) {
      const listingId = (event as CustomEvent<{ listingId?: unknown }>).detail?.listingId
      if (typeof listingId === 'string' && entries.some((entry) => entry.listingId === listingId)) {
        openPurchaseModal(listingId)
      }
    }
    window.addEventListener('open-purchase-modal', handleOpen)
    return () => window.removeEventListener('open-purchase-modal', handleOpen)
  })

  useEffect(() => {
    if (!initialOpen || !signedIn || entries.length === 0) return
    setSelectedListingId(initialListingId ?? entries[0].listingId)
    setOpen(true)
  }, [entries, initialListingId, initialOpen, signedIn])

  useEffect(() => {
    function handlePopState() {
      const wantsOpen = new URLSearchParams(window.location.search).get('buy') === '1'
      if (wantsOpen && signedIn) {
        setSelectedListingId((current) => current || initialListingId || entries[0]?.listingId || '')
        setOpen(true)
      } else {
        openedByHistoryRef.current = false
        setOpen(false)
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [entries, initialListingId, signedIn])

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
  }, [open, selected])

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
        aria-labelledby="purchase-dialog-title"
        tabIndex={-1}
        className="h-dvh w-full overflow-y-auto border-border bg-canvas shadow-modal outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge sm:h-auto sm:max-h-[calc(100dvh-3rem)] sm:max-w-5xl sm:rounded-lg sm:border"
      >
        <div className="sticky top-0 z-local flex items-center justify-between gap-4 border-b border-border bg-canvas/95 px-5 py-3 backdrop-blur-md md:px-8">
          <p id="purchase-dialog-title" className="label-eyebrow text-gold">
            Complete your investment
          </p>
          <button
            type="button"
            onClick={requestClose}
            className="label-action min-h-11 rounded-pill border border-border px-4 py-2 text-muted-foreground transition-colors duration-hover hover:border-edge hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-edge"
          >
            Close
          </button>
        </div>
        <PurchaseJourney
          preview={selected.preview}
          heroUrl={selected.heroUrl}
          initialView="terms"
          initialSelectedIndex={0}
          initialStakeValue={selected.preview.quotes[0]?.stake}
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
