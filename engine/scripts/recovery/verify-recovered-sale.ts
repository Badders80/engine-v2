/** Compare archived, restored-database and MyStable PDF hashes. */

import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

import { assertIsolatedTarget, postgresEnvironmentFromDatabaseUrl } from '../../src/lib/recovery/backup'
import { ACCEPTED_SALE_ID } from '../../src/lib/recovery/termFreeze'

const ACCEPTED_SHA256 = 'b85360b0ea455abb7e429bb547a3c525ef17a29544ada29f7ebf706da63304bc'
const PG_IMAGE = 'public.ecr.aws/supabase/postgres:17.12.0.000'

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

function sha256(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

function main(): void {
  loadLocalEnv()
  const archive = arg('archive')
  const mystable = arg('mystable')
  const evidence = arg('evidence')
  const targetRef = (process.env.RECOVERY_TARGET_REF ?? '').trim()
  const databaseUrl = (process.env.RECOVERY_TARGET_DB_URL ?? '').trim()
  if (!targetRef || !databaseUrl) throw new Error('RECOVERY_TARGET_REF and RECOVERY_TARGET_DB_URL are required')
  assertIsolatedTarget({ targetRef, databaseUrl })
  const env = { ...process.env, ...postgresEnvironmentFromDatabaseUrl(databaseUrl), PGSSLMODE: 'require' }
  const query = `select encode(extensions.digest(executed_pack_pdf, 'sha256'), 'hex') from public.sales where id='${ACCEPTED_SALE_ID}';`
  const result = spawnSync(
    'docker',
    ['run', '--rm', '--network', 'host', '-e', 'PGHOST', '-e', 'PGPORT', '-e', 'PGUSER', '-e', 'PGPASSWORD', '-e', 'PGDATABASE', '-e', 'PGSSLMODE', PG_IMAGE, 'psql', '-X', '-At', '-v', 'ON_ERROR_STOP=1', '-c', query],
    { env, encoding: 'utf8' },
  )
  if (result.status !== 0) throw new Error(`database hash read failed: ${result.stderr.trim()}`)
  const hashes = {
    accepted: ACCEPTED_SHA256,
    archive: sha256(archive),
    database: result.stdout.trim(),
    mystable: sha256(mystable),
  }
  for (const [source, hash] of Object.entries(hashes)) {
    if (hash !== ACCEPTED_SHA256) throw new Error(`${source} pack hash mismatch: ${hash}`)
  }
  const report = { ok: true, target_ref: targetRef, sale_id: ACCEPTED_SALE_ID, hashes }
  writeFileSync(evidence, `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 })
  console.log(JSON.stringify(report, null, 2))
}

try {
  main()
} catch (error) {
  console.error(`verify-recovered-sale refused: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}
