/** Retrieve an executed pack from private R2 without reading the database. */

import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { archiveConfigFromEnv, createR2ArchiveStore } from '../../src/lib/legal/archive'

function loadLocalEnv(): void {
  try {
    for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line)
      if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^"|"$/g, '')
    }
  } catch {
    /* rely on the process environment */
  }
}

function arg(name: string): string {
  const index = process.argv.indexOf(`--${name}`)
  const value = index >= 0 ? process.argv[index + 1] : undefined
  if (!value || value.startsWith('--')) throw new Error(`--${name} is required`)
  return value
}

async function main(): Promise<void> {
  loadLocalEnv()
  const contractId = arg('contract-id')
  const output = arg('output')
  if (!/^ES-DSL-\d{4}-\d{6}$/.test(contractId)) throw new Error(`invalid contract id: ${contractId}`)
  const store = createR2ArchiveStore(archiveConfigFromEnv(process.env))
  const manifestBytes = await store.get(`legal/${contractId}/manifest.json`)
  if (manifestBytes === null) throw new Error(`manifest missing for ${contractId}`)
  const manifest = JSON.parse(Buffer.from(manifestBytes).toString('utf8')) as { object_key?: unknown; pdf_sha256?: unknown }
  if (typeof manifest.object_key !== 'string' || typeof manifest.pdf_sha256 !== 'string') {
    throw new Error('manifest object key or PDF hash is missing')
  }
  const pdf = await store.get(manifest.object_key)
  if (pdf === null) throw new Error(`archive pack missing: ${manifest.object_key}`)
  const hash = createHash('sha256').update(pdf).digest('hex')
  if (hash !== manifest.pdf_sha256) throw new Error(`archive pack hash mismatch: ${hash}`)
  writeFileSync(output, pdf, { mode: 0o600 })
  console.log(JSON.stringify({ ok: true, contract_id: contractId, bytes: pdf.length, sha256: hash }, null, 2))
}

main().catch((error) => {
  console.error(`fetch-archive-pack refused: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
})
