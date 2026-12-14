import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(resolve(APP_ROOT, path), 'utf8')

describe('Sprint 12 design authority and mono boundary', () => {
  const design = read('DESIGN.md').replace(/\s+/g, ' ')
  const designLower = design.toLowerCase()
  const guard = read('../scripts/assert-design-tokens.sh').replace(/\s+/g, ' ')
  const source = (path: string) => read(`src/${path}`)

  it('defines mono as machine output rather than an editorial voice', () => {
    expect(design).not.toContain('Mono means money')
    expect(design).not.toContain('editorial voice')
    expect(design).toContain('Mono is machine output')
    expect(designLower).toContain('tables are the only numeric exception')
  })

  it('records the shared 416px width and sans step counter', () => {
    expect(design).toContain('max-w-[416px]')
    expect(design).not.toContain('max-w-[340px]')
    expect(design).toContain('label-eyebrow` eyebrow (`STEP X OF 5 · ...`)')
  })

  it('records the approved purchase-flow state and motion contracts', () => {
    expect(design).toContain('one-shot `document-review-shimmer`')
    expect(design).toContain('sole keyframe exception')
    expect(design).toContain('the sheet pane does not scroll')
    expect(design).toContain('an accepted row reads `Accepted`')
    expect(design).toContain('reserving mint labels and display-size money figures')
    expect(design).toContain('Return to Marketplace')
    expect(design).toContain('all identity state copy sits unboxed above the single boxed `StripeAttribution` panel')
  })

  it('guards figure-scale mono while preserving machine and table uses', () => {
    expect(guard).toMatch(/font-mono.*text-\(section\|card\)-heading/)
    expect(guard).not.toContain('MONO_MIGRATION_FILES')
    expect(guard).toContain('hash|session|contract|version')
    expect(guard).toContain('numeric table cells')
  })


  it('uses the UI face for figures and category labels across shipped surfaces', () => {
    expect(source('components/purchase/Step1Terms.tsx')).not.toContain('font-mono')
    expect(source('components/purchase/Step4Checkout.tsx')).not.toContain('font-mono')
    expect(source('components/HorseConversion.tsx')).not.toContain('font-mono')
    expect(source('components/PedigreeTree.tsx')).not.toContain('font-mono')
    expect(source('components/HorseDashboard.tsx'.replace('HorseDashboard', 'HorseDetailsTabs'))).not.toMatch(
      /font-mono text-card-heading/,
    )
    expect(source('components/HorseGallery.tsx')).not.toContain('label-spec')
    expect(source('app/page.tsx')).not.toContain('label-spec')
    expect(source('app/marketplace/[slug]/page.tsx')).not.toContain('label-spec')
    expect(source('components/MarketplaceBrowser.tsx')).not.toContain('label-spec')
  })

  it('keeps mono only on machine fields in Step 5 and MyStable', () => {
    const step5 = source('components/purchase/Step5Confirm.tsx')
    const mystable = source('app/mystable/page.tsx')
    expect(step5).not.toMatch(/font-mono[^\n]*formatStake/)
    expect(step5).not.toMatch(/font-mono[^\n]*formatAmount/)
    expect(mystable).not.toContain('font-mono text-card-heading font-medium')
    expect(step5).toContain('font-mono text-body font-medium break-all text-heading')
    expect(step5).toContain('step5Copy.session(sessionId)')
  })


  it('keeps Step 3 instructions in the UI face without mono document sublabels', () => {
    const step3 = source('components/purchase/Step3Documents.tsx')
    expect(step3).not.toContain('{step3Copy.version(pack.version)}')
    expect(step3).not.toMatch(/label-spec[^<]*Read to the end to accept/)
    expect(step3).toContain('step3Copy.scrollToRead')
  })
})
