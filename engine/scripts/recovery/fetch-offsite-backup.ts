/** Fetch and verify the offsite dump written by copy-backup-offsite.ts. */

import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import {
  archiveConfigFromEnv,
  createR2ArchiveStore,
} from '../../src/lib/legal/archive'
import { OFFSITE_DUMP_KEY, OFFSITE_MANIFEST_KEY } from '../../src/lib/recovery/backup'

function loadLocalEnv(): void {
  try {
    for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line)
      if (match && process.env[match[1]] === undefined) {
        process.env[match[1]] = match[2].replace(/^"|"$/g, '')
      }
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

function sha256(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex')
}

main().catch((error) => {
  console.error(`fetch-offsite-backup refused: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
})

async function main(): Promise<void> {
  loadLocalEnv()
  const evidenceDir = arg('evidence-dir')
  const store = createR2ArchiveStore(archiveConfigFromEnv(process.env))
  const dump = await store.get(OFFSITE_DUMP_KEY)
  const manifestBytes = await store.get(OFFSITE_MANIFEST_KEY)
  if (dump === null || manifestBytes === null) throw new Error('offsite dump or manifest is missing')
  const manifest = JSON.parse(Buffer.from(manifestBytes).toString('utf8')) as {
    bytes?: unknown
    sha256?: unknown
    backup_object_key?: unknown
  }
  if (manifest.bytes !== dump.length) throw new Error(`offsite bytes ${dump.length} != manifest ${String(manifest.bytes)}`)
  const digest = sha256(dump)
  if (manifest.sha256 !== digest) throw new Error(`offsite hash ${digest} != manifest ${String(manifest.sha256)}`)
  if (manifest.backup_object_key !== OFFSITE_DUMP_KEY) throw new Error('offsite manifest object key mismatch')

  const dumpPath = join(evidenceDir, 'slice-b-offsite.dump')
  writeFileSync(dumpPath, dump, { mode: 0o600 })
  writeFileSync(join(evidenceDir, 'slice-b-offsite-manifest.json'), manifestBytes, { mode: 0o600 })
  const report = { ok: true, dump_path: dumpPath, bytes: dump.length, sha256: digest }
  writeFileSync(join(evidenceDir, 'slice-b-offsite-fetch.log'), `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 })
  console.log(JSON.stringify(report, null, 2))
}
