/**
 * Copy the protected Sprint 04 dump to the private R2 archive with create-only
 * semantics, then read it back and record the hash and ETag.
 */

import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import { spawnSync } from 'node:child_process'

import { HeadObjectCommand, S3Client } from '@aws-sdk/client-s3'

import {
  archiveConfigFromEnv,
  createR2ArchiveStore,
  storeExactObject,
} from '../../src/lib/legal/archive'
import {
  OFFSITE_DUMP_KEY,
  OFFSITE_MANIFEST_KEY,
  buildBackupManifest,
  parseRestoreList,
} from '../../src/lib/recovery/backup'

const EXPECTED_BYTES = 1_115_691
const EXPECTED_SHA256 = 'aa3d8ddffdaad4ba5fcaab199bb545b1f6b3adc7926373a5e1c6bfaf85278a8f'
const PG_IMAGE = 'public.ecr.aws/supabase/postgres:17.12.0.000'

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

async function main(): Promise<void> {
  loadLocalEnv()
  const source = arg('source')
  const evidenceDir = arg('evidence-dir')
  const stat = statSync(source)
  if ((stat.mode & 0o777) !== 0o600) throw new Error(`backup mode is not 0600: ${(stat.mode & 0o777).toString(8)}`)
  if (stat.size !== EXPECTED_BYTES) throw new Error(`backup bytes ${stat.size} != ${EXPECTED_BYTES}`)

  const dump = readFileSync(source)
  const digest = sha256(dump)
  if (digest !== EXPECTED_SHA256) throw new Error(`backup hash ${digest} != ${EXPECTED_SHA256}`)

  const list = spawnSync(
    'docker',
    [
      'run',
      '--rm',
      '--network',
      'host',
      '-v',
      `${dirname(source)}:/backup:ro`,
      PG_IMAGE,
      'pg_restore',
      '--list',
      `/backup/${basename(source)}`,
    ],
    { encoding: 'utf8' },
  )
  if (list.status !== 0) throw new Error(`pg_restore --list failed: ${list.stderr.trim()}`)
  parseRestoreList(list.stdout)

  const manifest = buildBackupManifest({
    sourceProjectRef: 'bnxytinikttypaxixemw',
    bytes: dump.length,
    sha256: digest,
    createdAt: new Date().toISOString(),
  })
  const manifestBytes = Buffer.from(`${JSON.stringify(manifest, null, 2)}\n`)
  const config = archiveConfigFromEnv(process.env)
  const store = createR2ArchiveStore(config)
  const dumpResult = await storeExactObject({
    store,
    key: OFFSITE_DUMP_KEY,
    body: dump,
    contentType: 'application/octet-stream',
  })
  const manifestResult = await storeExactObject({
    store,
    key: OFFSITE_MANIFEST_KEY,
    body: manifestBytes,
    contentType: 'application/json',
  })

  const readback = await store.get(OFFSITE_DUMP_KEY)
  if (readback === null || !Buffer.from(readback).equals(dump)) {
    throw new Error('offsite dump read-back differs from the protected source')
  }

  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  })
  const head = await client.send(new HeadObjectCommand({ Bucket: config.bucketName, Key: OFFSITE_DUMP_KEY }))
  const report = {
    ok: true,
    source,
    dump_object_key: OFFSITE_DUMP_KEY,
    manifest_object_key: OFFSITE_MANIFEST_KEY,
    bytes: dump.length,
    sha256: digest,
    etag: head.ETag ?? null,
    dump_created: dumpResult.created,
    manifest_created: manifestResult.created,
    storage: manifest.storage,
  }
  await mkdir(evidenceDir, { recursive: true })
  await writeFile(join(evidenceDir, 'slice-b-offsite-manifest.json'), manifestBytes)
  await writeFile(join(evidenceDir, 'slice-b-copy.log'), `${JSON.stringify(report, null, 2)}\n`)
  console.log(JSON.stringify(report, null, 2))
}

main().catch((error) => {
  console.error(`copy-backup-offsite refused: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
})
