import { execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

import { describe, expect, it } from 'vitest'

import {
  renderLegalPdfWithReportLab,
  type LegalPdfDocumentStatus,
} from '../src/lib/legal/package'

const execFileAsync = promisify(execFile)

async function renderAndExtractText(documentStatus: LegalPdfDocumentStatus): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'evolution-pack-banner-'))
  const outputPath = join(dir, 'contract.pdf')
  try {
    await renderLegalPdfWithReportLab({
      outputPath,
      contractId: 'ES-DSL-2026-900020',
      documentStatus,
      legalPackVersion: '1.0.4',
      investorName: 'Arlo Testwalker',
      horseName: 'Mulan The Brave (NZ)',
      executedDate: '2026-12-01',
      createdAt: '2026-12-01T00:00:00.000Z',
      pdsMarkdown: '# Product Disclosure Statement\n\nPDS fixture body.\n',
      saMarkdown: '# Syndicate Agreement\n\nSA fixture body.\n',
    })
    const { stdout } = await execFileAsync('pdftotext', [outputPath, '-'])
    return stdout
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

/**
 * Option A (Slice C follow-up): draft and executed packs must be visually
 * distinguishable. A draft keeps MOCK — NOT EXECUTED; an executed pack carries
 * EXECUTED plus the contract id and must never contain MOCK.
 */
describe('Investor Pack document status', () => {
  it('draft packs keep the MOCK — NOT EXECUTED banner', async () => {
    const text = await renderAndExtractText('draft')
    expect(text).toMatch(/MOCK/)
    expect(text).toMatch(/NOT EXECUTED/)
  }, 30000)

  it('executed packs print EXECUTED with the contract id and no MOCK banner', async () => {
    const text = await renderAndExtractText('executed')
    expect(text).toMatch(/EXECUTED/)
    expect(text).toContain('ES-DSL-2026-900020')
    expect(text).not.toMatch(/MOCK/)
  }, 30000)
})
