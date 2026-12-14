import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

import {
  LegalReader,
  Step3Documents,
  type Step3DocumentsProps,
} from '../src/components/purchase/Step3Documents'
import { LegalMarkdown } from '../src/components/purchase/legalMarkdown'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(`${APP_ROOT}${path}`, 'utf8')

const props: Step3DocumentsProps = {
  horse: {
    legalName: 'Mulan The Brave (NZ)',
    barnName: 'Mulan',
    trainer: 'Kevin & Stephen Gray',
    microchip: '985141001234567',
    lifeNumber: 'NZ-2023-001234',
  },
  offer: {
    horseName: 'Mulan The Brave (NZ)',
    slug: 'mulan-the-brave',
    listedStake: 5,
    remainingStake: 4.5,
    minimumStake: 0.01,
    step: 0.01,
    investorSplit: 75,
    campaignEnd: 'Jun 2028',
    campaignEndDate: '2028-06-30',
    distributionSchedule: 'quarterly',
    syndicateSize: 5,
  },
  quote: { stake: 0.1, monthlyNzd: 7, initialNzd: 33 },
  remainingLeaseMonths: 18,
  pack: {
    version: '1.0.5',
    pds: { markdown: '# Product Disclosure Statement\n\n**Contract ID:** DRAFT — NOT ASSIGNED', hash: 'a'.repeat(64) },
    sa: { markdown: '# Syndicate Agreement\n\n## 1. Formation', hash: 'b'.repeat(64) },
  },
  declarations: [
    'I am at least 18 years of age.',
    'I am not disqualified or excluded under NZTR rules.',
    'I understand participation is a fixed-term leasehold interest.',
    'I will provide proof of address when requested.',
  ],
  pdsRead: false,
  pdsAccepted: false,
  saRead: false,
  saAccepted: false,
  declarationsAccepted: [],
  onPdsRead: vi.fn(),
  onPdsAccepted: vi.fn(),
  onSaRead: vi.fn(),
  onSaAccepted: vi.fn(),
  onToggleDeclaration: vi.fn(),
  legalName: 'ALEXANDER BADDELEY',
}

describe('Slice 11-3 legal markdown renderer', () => {
  it('renders the supported legal corpus without injecting HTML', () => {
    const markdown = [
      '# Product Disclosure Statement',
      '',
      '## Key Information',
      '',
      '**Bold heading** and plain text',
      '',
      '- Top level',
      '  - Nested level',
      '',
      '1. First confirmation',
      '2. Second confirmation',
      '',
      '| Attribute | Detail |',
      '| :--- | :--- |',
      '| Legal Name | Mulan The Brave |',
      '',
      'A hard break follows.  ',
      'Next line.',
      '',
      '---',
      '',
      '> Unsupported construct stays literal.',
    ].join('\n')
    const html = renderToStaticMarkup(createElement(LegalMarkdown, { markdown }))

    expect(html).toContain('<h1')
    expect(html).toContain('<h2')
    expect(html).toContain('<strong>Bold heading</strong>')
    expect(html).toContain('<ul')
    expect(html).toContain('<ol')
    expect(html).toContain('<table')
    expect(html).toContain('<br/>')
    expect(html).toContain('<hr')
    expect(html).toContain('&gt; Unsupported construct stays literal.')
    expect(html).not.toContain('## Key Information')
    expect(html).not.toContain('|---|')
    expect(html).not.toContain('**Bold heading**')
  })

  it('does not use an HTML string injection path', () => {
    const source = read('src/components/purchase/legalMarkdown.tsx')
    expect(source).not.toContain('dangerouslySetInnerHTML')
    expect(source).not.toContain('innerHTML')
  })
})

describe('Slice 11-3 document disclosure and read-to-end contract', () => {
  it('starts both documents closed and leaves collapsed content unmounted', () => {
    const html = renderToStaticMarkup(createElement(Step3Documents, props))

    expect((html.match(/aria-expanded="false"/g) ?? []).length).toBe(2)
    expect(html).not.toContain('role="region"')
    expect(html).not.toContain('data-testid="legal-read-end"')
    expect(html).not.toContain('Statutory declarations')
    expect(html).not.toContain('Select all')
    expect(html).toContain('Microchip 985141001234567')
    expect(html).toContain('Life number NZ-2023-001234')
    expect(html).toContain('Term Sheet')
    expect(html).toContain('Mulan The Brave (NZ)')
    expect(html).toContain('>Your stake</dt>')
    expect(html).toContain('0.10% fixed-term leasehold (of 5.00% total syndicate)')
    expect(html).toContain('3-month refundable deposit, current month, and 1 month in advance')
    expect(html).toMatch(/\/month from 1st (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \(GST inclusive\)/)
    expect(html).toContain('>Distributions:</span> Paid quarterly from official NZTR results')
    expect(html).toContain('>Early retirement:</span>')
    expect(html).toContain('>Exits &amp; defaults:</span>')
    expect(html).toContain('text-spot-mint">Investor return</dt>')
    expect(html).toContain('text-spot-mint">75%</span>')
    expect(html).not.toContain('text-spot-mint">Term Sheet')
  })

  it('keeps document rows single-line with uniform Review pills and Accepted rather than Complete', () => {
    const locked = renderToStaticMarkup(createElement(Step3Documents, props))
    expect(locked).not.toContain('Legal name from identity')
    expect(locked).not.toContain('Read to the end to accept')
    expect(locked).not.toContain('Version 1.0.5')
    expect(locked).not.toContain('Unlocks after PDS')
    expect(locked).not.toContain('>Locked<')
    expect((locked.match(/>Review</g) ?? []).length).toBe(2)
    expect((locked.match(/\bw-28\b/g) ?? []).length).toBe(2)
    expect(locked).toContain('disabled=""')

    const accepted = renderToStaticMarkup(
      createElement(Step3Documents, {
        ...props,
        pdsRead: true,
        pdsAccepted: true,
        saRead: true,
        saAccepted: true,
        declarationsAccepted: props.declarations,
      }),
    )
    expect((accepted.match(/>Accepted</g) ?? []).length).toBe(2)
    expect(accepted).not.toContain('Version 1.0.5')
    expect(accepted).not.toContain('>Complete<')
  })

  it('shows missing authoritative asset data instead of guessing', () => {
    const html = renderToStaticMarkup(
      createElement(Step3Documents, {
        ...props,
        horse: { ...props.horse, microchip: null, lifeNumber: null },
        offer: { ...props.offer, distributionSchedule: 'monthly' },
      }),
    )

    expect(html).toContain('Microchip unavailable')
    expect(html).toContain('Life number unavailable')
    expect(html).toContain('Paid monthly from official NZTR results')
    expect(html).not.toContain('Paid quarterly from official NZTR results')
  })

  it('exposes a focusable legal reader, status region and final sentinel', () => {
    const html = renderToStaticMarkup(
      createElement(LegalReader, {
        markdown: props.pack.pds.markdown,
        hash: props.pack.pds.hash,
        label: 'Product Disclosure Statement',
        read: false,
        onRead: vi.fn(),
      }),
    )

    expect(html).toContain('tabindex="0"')
    expect(html).toContain('role="region"')
    expect(html).toContain('aria-label="Product Disclosure Statement document"')
    expect(html).toContain('data-testid="legal-read-end"')
    expect(html).toContain('role="status"')
    expect(html).toContain('Scroll to the end of this document to enable acceptance.')
    expect(html.indexOf('SHA-256:')).toBeLessThan(html.indexOf('data-testid="legal-read-end"'))
  })

  it('returns the next document to the top before observing it', () => {
    const source = read('src/components/purchase/Step3Documents.tsx')
    const resetIndex = source.indexOf('previousHashRef.current === hash')
    const observerIndex = source.indexOf('new IntersectionObserver')
    expect(resetIndex).toBeGreaterThan(-1)
    expect(observerIndex).toBeGreaterThan(resetIndex)
    expect(source.slice(resetIndex, observerIndex)).toContain('scrollTop = 0')
  })

  it('wires the observer, hash reset and individual declarations', () => {
    const source = read('src/components/purchase/Step3Documents.tsx')
    const journey = read('src/components/purchase/PurchaseJourney.tsx')

    expect(source).toContain('new IntersectionObserver')
    expect(source).toContain('root: scroller')
    expect(source).toContain('previousHashRef')
    expect(source).toContain('setReachedEnd(false)')
    expect(source).toContain('onRead(false)')
    expect(source).toContain('declarations.map')
    expect(source).toContain('onToggleDeclaration(declaration)')
    expect(source).toContain("openDocument === 'pds' ?")
    expect(source).toContain("openDocument === 'sa' ?")
    expect(source).not.toContain('onSelectAllDeclarations')
    expect(journey).not.toContain('selectAllDeclarations')
  })

  it('binds both acceptance labels to the KYC contract name', () => {
    const source = read('src/components/purchase/Step3Documents.tsx')
    expect(source).toContain('step3Copy.acceptPds(legalName)')
    expect(source).toContain('step3Copy.acceptSa(legalName)')
    expect(source).not.toContain('agree to be bound by this document.')
  })

  it('uses legal-surface ink for every label in the read bar', () => {
    const source = read('src/components/purchase/Step3Documents.tsx')
    const barStart = source.indexOf('sticky bottom-0')
    const barEnd = source.lastIndexOf('data-testid="legal-read-end"')
    expect(barStart).toBeGreaterThan(-1)
    expect(barEnd).toBeGreaterThan(barStart)
    const bar = source.slice(barStart, barEnd)
    expect(bar).toContain('text-legal-ink')
    expect(bar).not.toContain('text-muted-foreground')
  })

})

describe('Sprint 12 Slice 12E document flow', () => {
  const source = read('src/components/purchase/Step3Documents.tsx')
  const journey = read('src/components/purchase/PurchaseJourney.tsx')
  const globals = read('src/app/globals.css')

  it('uses actionable whole-row hover, arrow and one-shot Review shimmer without looping', () => {
    expect(source).toContain('document-review-shimmer')
    expect(source).toContain('group-hover:text-hover')
    expect(source).toContain('group-hover:translate-x-0.5')
    expect(source).toContain('hover:bg-raised')
    expect(source).toContain('focus-visible:bg-raised')
    expect(globals).toContain('animation-iteration-count: 1')
    expect(source).not.toContain('animate-pulse')
    const saRow = source.slice(source.indexOf("toggleDocument('sa')"), source.indexOf("toggleDocument('sa')") + 900)
    expect(saRow).toContain("saLocked ? ''")
  })

  it('renders uniform Review and Accepted pill states while disabling SA until PDS acceptance', () => {
    const complete = renderToStaticMarkup(
      createElement(Step3Documents, {
        ...props,
        pdsRead: true,
        pdsAccepted: true,
        saRead: true,
        saAccepted: true,
        declarationsAccepted: props.declarations,
      }),
    )
    expect((complete.match(/>Accepted</g) ?? []).length).toBe(2)
    expect(complete).not.toContain('>Complete<')
    expect(complete).toContain('text-status-active')
    expect(complete).not.toContain('Read to the end to accept')
    expect(complete).not.toContain('>Locked<')

    const locked = renderToStaticMarkup(createElement(Step3Documents, props))
    expect((locked.match(/>Review</g) ?? []).length).toBe(2)
    expect(locked).toContain('disabled=""')
  })

  it('opens one panel-owned scroller containing paper, declarations and acceptance', () => {
    expect(source).toContain('data-testid="legal-panel-scroller"')
    expect(source).toContain('data-purchase-document-open')
    expect(source).toContain('overflow-y-auto')
    expect(source).not.toContain('max-h-[55dvh]')
    expect(source).toContain('onDocumentOpenChange')
    expect(source).toContain('declarations.length > 0')
    expect(source).toContain('every((declaration) => declarationsAccepted.includes(declaration))')
    expect(source).toContain("setOpenDocument(null)")
    expect(journey).toContain('documentPaneOpen')
    expect(journey).toContain('overflow-hidden')
    expect(journey).toContain('flex min-h-0 flex-1 flex-col transition duration-step')
    expect(source).toContain("documentOpen ? 'min-h-0 flex-1' : 'min-h-full'")
  })
})
