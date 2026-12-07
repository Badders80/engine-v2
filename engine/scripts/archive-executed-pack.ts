/**
 * Archive one accepted executed Investor Pack and its six-field manifest.
 *
 * Usage from engine/:
 *   pnpm exec tsx scripts/archive-executed-pack.ts \
 *     --sale-id <uuid> --evidence-dir /absolute/evidence/path
 *
 * The sale row is read-only. The exact PDF bytes are verified before and after
 * upload. The private archive bucket is configured only through ARCHIVE_R2_*.
 */

import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { createClient } from '@supabase/supabase-js'

import {
  archiveConfigFromEnv,
  archiveKeysFor,
  assertAcceptedArchiveSourceUrl,
  buildArchiveManifest,
  createR2ArchiveStore,
  storeExactObject,
  templateFilesForPack,
} from '../src/lib/legal/archive'

const ENGINE_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

function loadLocalEnv(): void {
  try {
    for (const line of readFileSync(join(ENGINE_ROOT, '.env.local'), 'utf8').split(/\r?\n/)) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line)
      if (match && process.env[match[1]] === undefined) {
        process.env[match[1]] = match[2].replace(/^"|"$/g, '')
      }
    }
  } catch {
    /* rely on the process environment */
  }
}

function optionalArg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`)
  const value = index >= 0 ? process.argv[index + 1] : undefined
  if (index >= 0 && (!value || value.startsWith('--'))) {
    throw new Error(`--${name} requires a value`)
  }
  return value
}

function arg(name: string): string {
  const value = optionalArg(name)
  if (!value) throw new Error(`--${name} is required`)
  return value
}

function decodeBytea(value: unknown): Buffer {
  if (typeof value !== 'string' || !value.startsWith('\\x')) {
    throw new Error('sales.executed_pack_pdf is not a PostgREST bytea value')
  }
  const bytes = Buffer.from(value.slice(2), 'hex')
  if (bytes.length === 0) throw new Error('sales.executed_pack_pdf decoded to zero bytes')
  return bytes
}

function sha256(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex')
}

function pdfText(bytes: Uint8Array): string {
  const result = spawnSync('pdftotext', ['-', '-'], { input: Buffer.from(bytes) })
  if (result.error) throw result.error
  if (result.status !== 0) {
    throw new Error(`pdftotext failed: ${result.stderr.toString('utf8').trim()}`)
  }
  return result.stdout.toString('utf8')
}

async function main(): Promise<void> {
  loadLocalEnv()
  const saleId = optionalArg('sale-id')
  const contractId = optionalArg('contract-id')
  if (!saleId && !contractId) {
    throw new Error('--sale-id or --contract-id is required')
  }
  const evidenceDir = arg('evidence-dir')

  const url = process.env.RECOVERY_SOURCE_URL
  const key = process.env.RECOVERY_SOURCE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error('RECOVERY_SOURCE_URL and RECOVERY_SOURCE_SERVICE_ROLE_KEY are required')
  }
  assertAcceptedArchiveSourceUrl(url)

  const supabase = createClient(url, key)
  const query = supabase
    .from('sales')
    .select('id, contract_id, created_at, executed_pack_pdf, executed_pack_pdf_hash')
  const { data: sale, error } = await (saleId
    ? query.eq('id', saleId)
    : query.eq('contract_id', contractId!)
  ).maybeSingle()
  if (error) throw new Error(`sales read failed: ${error.message}`)
  if (!sale) throw new Error(`no sale for ${saleId ?? contractId}`)
  if (typeof sale.contract_id !== 'string' || sale.contract_id.trim() === '') {
    throw new Error('sale has no contract id')
  }
  if (typeof sale.created_at !== 'string' || sale.created_at.trim() === '') {
    throw new Error('sale has no creation timestamp')
  }
  if (typeof sale.executed_pack_pdf_hash !== 'string') {
    throw new Error('sale has no executed pack hash')
  }

  const pdf = decodeBytea(sale.executed_pack_pdf)
  const actualHash = sha256(pdf)
  if (actualHash !== sale.executed_pack_pdf_hash) {
    throw new Error(`sale pack hash mismatch: bytes ${actualHash} != stored ${sale.executed_pack_pdf_hash}`)
  }

  const text = pdfText(pdf)
  const legalPack = /Legal pack\s+([0-9]+\.[0-9]+\.[0-9]+)/i.exec(text)?.[1]
  if (!legalPack) throw new Error('executed pack does not state its legal pack version')

  const checksumText = await readFile(join(ENGINE_ROOT, 'src/templates/SHA256SUMS'), 'utf8')
  const templateFiles = templateFilesForPack(legalPack, checksumText)
  const manifest = buildArchiveManifest({
    contractId: sale.contract_id,
    saleId: sale.id,
    pdfSha256: actualHash,
    templateVersions: { legal_pack: legalPack, files: templateFiles },
    createdAt: sale.created_at,
  })
  const keys = archiveKeysFor(sale.contract_id, actualHash)
  const store = createR2ArchiveStore(archiveConfigFromEnv(process.env))

  const packResult = await storeExactObject({
    store,
    key: keys.pack,
    body: pdf,
    contentType: 'application/pdf',
  })
  const manifestBytes = Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`)
  const manifestResult = await storeExactObject({
    store,
    key: keys.manifest,
    body: manifestBytes,
    contentType: 'application/json',
  })

  const archivedPdf = await store.get(keys.pack)
  const archivedManifest = await store.get(keys.manifest)
  if (archivedPdf === null || archivedManifest === null) {
    throw new Error('archive read-back did not return both objects')
  }
  const archivedHash = sha256(archivedPdf)
  if (archivedHash !== actualHash) {
    throw new Error(`archive pack read-back hash mismatch: ${archivedHash}`)
  }
  if (!Buffer.from(archivedManifest).equals(Buffer.from(manifestBytes))) {
    throw new Error('archive manifest read-back differs from the accepted manifest')
  }

  await mkdir(evidenceDir, { recursive: true })
  await writeFile(join(evidenceDir, 'slice-a-executed-pack.pdf'), archivedPdf)
  await writeFile(join(evidenceDir, 'slice-a-archive-manifest.json'), archivedManifest)
  const log = {
    ok: true,
    sale_id: sale.id,
    contract_id: sale.contract_id,
    pack_sha256: actualHash,
    pack_bytes: archivedPdf.length,
    pack_object_key: keys.pack,
    manifest_object_key: keys.manifest,
    pack_created: packResult.created,
    manifest_created: manifestResult.created,
  }
  await writeFile(join(evidenceDir, 'slice-a-archive.log'), `${JSON.stringify(log, null, 2)}\n`)
  console.log(JSON.stringify(log, null, 2))
}

main().catch((error) => {
  console.error(`archive-executed-pack refused: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
})
