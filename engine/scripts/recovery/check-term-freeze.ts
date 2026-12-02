/** Prove the restored sale is append-only and its sold-term snapshot is frozen. */

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'

import { assertIsolatedTarget, postgresEnvironmentFromDatabaseUrl } from '../../src/lib/recovery/backup'
import {
  SALES_MUTATION_PROBES,
  assertSaleSnapshotUnchanged,
  offerEditSql,
  saleSnapshotSql,
} from '../../src/lib/recovery/termFreeze'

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

function main(): void {
  loadLocalEnv()
  const evidenceDir = arg('evidence-dir')
  const targetRef = (process.env.RECOVERY_TARGET_REF ?? '').trim()
  const databaseUrl = (process.env.RECOVERY_TARGET_DB_URL ?? '').trim()
  if (!targetRef || !databaseUrl) throw new Error('RECOVERY_TARGET_REF and RECOVERY_TARGET_DB_URL are required')
  assertIsolatedTarget({ targetRef, databaseUrl })
  const env = { ...process.env, ...postgresEnvironmentFromDatabaseUrl(databaseUrl), PGSSLMODE: 'require' }

  function psql(sql: string): { status: number | null; stdout: string; stderr: string } {
    const result = spawnSync(
      'docker',
      [
        'run', '--rm', '--network', 'host',
        '-e', 'PGHOST', '-e', 'PGPORT', '-e', 'PGUSER', '-e', 'PGPASSWORD', '-e', 'PGDATABASE', '-e', 'PGSSLMODE',
        PG_IMAGE, 'psql', '-X', '-AtF', '\t', '-v', 'ON_ERROR_STOP=1', '-c', sql,
      ],
      { env, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 },
    )
    return { status: result.status, stdout: result.stdout, stderr: result.stderr }
  }

  const before = psql(saleSnapshotSql())
  if (before.status !== 0 || !before.stdout.trim()) throw new Error('could not capture sale snapshot before probe')
  const log: string[] = [`TARGET_REF=${targetRef}`, 'SALE_SNAPSHOT_BEFORE=PASS']
  for (const probe of SALES_MUTATION_PROBES) {
    const result = psql(probe.sql)
    log.push(`${probe.name}_STATUS=${String(result.status)}`, result.stderr.trim())
    if (result.status === 0) throw new Error(`${probe.name} unexpectedly succeeded`)
    if (!/refus|append-only|permission|denied|mutation/i.test(result.stderr)) {
      throw new Error(`${probe.name} failed for an unexpected reason: ${result.stderr.trim()}`)
    }
  }

  const offerEdit = psql(offerEditSql())
  log.push(`offer-edit_STATUS=${String(offerEdit.status)}`, offerEdit.stderr.trim())
  if (offerEdit.status !== 0) throw new Error(`offer edit failed: ${offerEdit.stderr.trim()}`)

  const after = psql(saleSnapshotSql())
  if (after.status !== 0 || !after.stdout.trim()) throw new Error('could not capture sale snapshot after probe')
  assertSaleSnapshotUnchanged(before.stdout, after.stdout)
  log.push('SALE_SNAPSHOT_AFTER=PASS', 'SALE_SNAPSHOT_DIFF=EMPTY', 'STATUS=0')

  writeFileSync(join(evidenceDir, 'slice-c-sale-before.tsv'), before.stdout, { mode: 0o600 })
  writeFileSync(join(evidenceDir, 'slice-c-sale-after-offer-edit.tsv'), after.stdout, { mode: 0o600 })
  writeFileSync(join(evidenceDir, 'slice-c-term-freeze.log'), `${log.join('\n')}\n`, { mode: 0o600 })
  console.log(JSON.stringify({ ok: true, target_ref: targetRef, probes: SALES_MUTATION_PROBES.map((probe) => probe.name), offer_edit: 'pass', snapshot_unchanged: true }, null, 2))
}

try {
  main()
} catch (error) {
  console.error(`check-term-freeze refused: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}
