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

  it('defines mono as machine output rather than an editorial voice', () => {
    expect(design).not.toContain('Mono means money')
    expect(design).not.toContain('editorial voice')
    expect(design).toContain('Mono is machine output')
    expect(designLower).toContain('tables are the only numeric exception')
  })

  it('records the shared 360px width and sans step counter', () => {
    expect(design).toContain('max-w-[360px]')
    expect(design).not.toContain('max-w-[340px]')
    expect(design).toContain('label-eyebrow` eyebrow (`STEP X OF 5 · ...`)')
  })

  it('records the approved purchase-flow state and motion contracts', () => {
    expect(design).toContain('one-shot `document-review-shimmer`')
    expect(design).toContain('sole keyframe exception')
    expect(design).toContain('the sheet pane does not scroll')
    expect(design).toContain('a completed row reads `Complete`')
    expect(design).toContain('Return to Marketplace')
  })

  it('guards figure-scale mono while preserving machine and table uses', () => {
    expect(guard).toMatch(/font-mono.*text-\(section\|card\)-heading/)
    expect(guard).toContain('MONO_MIGRATION_FILES')
    expect(guard).toContain('hash|session|contract|version')
    expect(guard).toContain('numeric table cells')
  })
})
