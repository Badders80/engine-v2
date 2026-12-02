/** Restore the verified offsite dump into one disposable Supabase target. */

import { readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { performance } from 'node:perf_hooks'
import { spawnSync } from 'node:child_process'

import {
  assertIsolatedTarget,
  postgresEnvironmentFromDatabaseUrl,
  restoreStages,
} from '../../src/lib/recovery/backup'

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

main().catch((error) => {
  console.error(`restore-backup refused: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
})

async function main(): Promise<void> {
  loadLocalEnv()
  const dump = arg('dump')
  const logPath = arg('evidence-log')
  const targetRef = (process.env.RECOVERY_TARGET_REF ?? '').trim()
  const databaseUrl = (process.env.RECOVERY_TARGET_DB_URL ?? '').trim()
  if (!targetRef || !databaseUrl) throw new Error('RECOVERY_TARGET_REF and RECOVERY_TARGET_DB_URL are required')
  assertIsolatedTarget({ targetRef, databaseUrl })

  const postgresEnv = postgresEnvironmentFromDatabaseUrl(databaseUrl)
  const stages = restoreStages(`/backup/${basename(dump)}`, postgresEnv.PGDATABASE)
  const started = performance.now()
  const sections: string[] = [
    `TARGET_REF=${targetRef}`,
    `DUMP=${dump}`,
    `STAGES=${stages.map((stage) => stage.name).join(',')}`,
  ]

  for (const [index, stage] of stages.entries()) {
    const stageStarted = performance.now()
    const result = spawnSync(
      'docker',
      [
        'run',
        '--rm',
        '--network',
        'host',
        '-e',
        'PGHOST',
        '-e',
        'PGPORT',
        '-e',
        'PGUSER',
        '-e',
        'PGPASSWORD',
        '-e',
        'PGDATABASE',
        '-e',
        'PGSSLMODE',
        '-v',
        `${dirname(dump)}:/backup:ro`,
        PG_IMAGE,
        'pg_restore',
        ...stage.args,
      ],
      {
        env: {
          ...process.env,
          ...postgresEnv,
          PGSSLMODE: 'require',
        },
        encoding: 'utf8',
        maxBuffer: 20 * 1024 * 1024,
      },
    )
    const stageMs = Math.round(performance.now() - stageStarted)
    sections.push(
      [
        `STAGE_${index + 1}=${stage.name}`,
        `STAGE_${index + 1}_ELAPSED_MS=${stageMs}`,
        `STAGE_${index + 1}_STATUS=${String(result.status)}`,
        result.stdout,
        result.stderr,
      ].join('\n'),
    )
    if (result.error || result.status !== 0) {
      sections.push(`TOTAL_ELAPSED_MS=${Math.round(performance.now() - started)}`)
      writeFileSync(logPath, sections.join('\n'), { mode: 0o600 })
      if (result.error) throw result.error
      throw new Error(`stage ${stage.name} exited ${String(result.status)}; see ${logPath}`)
    }
  }

  const elapsedMs = Math.round(performance.now() - started)
  sections.push(`TOTAL_ELAPSED_MS=${elapsedMs}`, 'STATUS=0')
  writeFileSync(logPath, sections.join('\n'), { mode: 0o600 })
  console.log(JSON.stringify({
    ok: true,
    target_ref: targetRef,
    elapsed_ms: elapsedMs,
    stages: stages.map((stage) => stage.name),
  }, null, 2))
}
