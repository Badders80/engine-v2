/**
 * Slice D operator procedure: record a manual Investor Pack delivery.
 *
 * Usage (from engine/):
 *   pnpm exec tsx scripts/record-pack-delivery.ts \
 *     --contract-id ES-DSL-2026-900020 --eml /path/to/sent.eml --operator "Evo"
 *
 * It refuses unless:
 *  - the sale exists and its executed_pack_pdf hash matches executed_pack_pdf_hash;
 *  - the .eml contains a PDF attachment whose sha256 equals that same hash;
 *  - the investor_pack_delivery outbox row exists and can be marked sent.
 * It updates only that follow-up row; sales and pack bytes are never touched.
 */

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

function loadLocalEnv(): void {
  try {
    for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line)
      if (match && process.env[match[1]] === undefined) {
        process.env[match[1]] = match[2].replace(/^"|"$/g, '')
      }
    }
  } catch {
    /* no local env file; rely on the process environment */
  }
}

function arg(name: string): string {
  const index = process.argv.indexOf(`--${name}`)
  const value = index >= 0 ? process.argv[index + 1] : undefined
  if (!value || value.startsWith('--')) throw new Error(`--${name} is required`)
  return value
}

function decodeBytea(value: unknown): Buffer {
  if (typeof value !== 'string' || !value.startsWith('\\x')) {
    throw new Error('executed_pack_pdf is not a PostgREST bytea value')
  }
  return Buffer.from(value.slice(2), 'hex')
}

function extractPdfAttachment(eml: string): Buffer {
  const match = /content-type:\s*application\/pdf[^\n]*\r?\n(?:[^\n]*\r?\n)*?\r?\n([A-Za-z0-9+/=\r\n]+)/i.exec(eml)
  if (!match) throw new Error('the .eml has no base64 application/pdf attachment')
  const base64 = match[1].replace(/\s+/g, '')
  const bytes = Buffer.from(base64, 'base64')
  if (bytes.length === 0) throw new Error('the .eml PDF attachment decoded to zero bytes')
  return bytes
}

function sha256(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex')
}

async function main(): Promise<void> {
  loadLocalEnv()
  const contractId = arg('contract-id')
  const emlPath = arg('eml')
  const operator = arg('operator')
  const evidencePath = process.argv.includes('--evidence-path')
    ? arg('evidence-path')
    : emlPath

  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required')

  const supabase = createClient(url, key)
  const { data: sale, error: saleError } = await supabase
    .from('sales')
    .select('id, contract_id, executed_pack_pdf, executed_pack_pdf_hash')
    .eq('contract_id', contractId)
    .maybeSingle()
  if (saleError) throw new Error(`sales read failed: ${saleError.message}`)
  if (!sale) throw new Error(`no sale for contract ${contractId}`)

  const pdf = decodeBytea(sale.executed_pack_pdf)
  const pdfHash = sha256(pdf)
  if (pdfHash !== sale.executed_pack_pdf_hash) {
    throw new Error(`sale pack hash mismatch: bytes ${pdfHash} != stored ${sale.executed_pack_pdf_hash}`)
  }

  const attachment = extractPdfAttachment(readFileSync(emlPath, 'utf8'))
  const attachmentHash = sha256(attachment)
  if (attachmentHash !== sale.executed_pack_pdf_hash) {
    throw new Error(`email attachment hash mismatch: ${attachmentHash} != ${sale.executed_pack_pdf_hash}`)
  }

  const { data: row, error: rowError } = await supabase
    .from('sale_followups')
    .select('id, status')
    .eq('sale_id', sale.id)
    .eq('kind', 'investor_pack_delivery')
    .maybeSingle()
  if (rowError) throw new Error(`sale_followups read failed: ${rowError.message}`)
  if (!row) throw new Error('investor_pack_delivery follow-up row is missing')
  if (!['pending', 'failed'].includes(row.status)) {
    throw new Error(`investor_pack_delivery is ${row.status}; refusing to overwrite a sent row`)
  }

  const { error: updateError } = await supabase
    .from('sale_followups')
    .update({
      status: 'sent',
      attachment_sha256: sale.executed_pack_pdf_hash,
      operator,
      evidence_path: evidencePath,
      sent_at: new Date().toISOString(),
    })
    .eq('id', row.id)
    .eq('kind', 'investor_pack_delivery')
  if (updateError) throw new Error(`follow-up update failed: ${updateError.message}`)

  console.log(JSON.stringify({
    ok: true,
    contract_id: contractId,
    sale_id: sale.id,
    executed_pack_pdf_hash: sale.executed_pack_pdf_hash,
    attachment_sha256: attachmentHash,
    operator,
    evidence_path: evidencePath,
  }, null, 2))
}

main().catch((error) => {
  console.error(`record-pack-delivery refused: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
})
