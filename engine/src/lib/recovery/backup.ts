/**
 * Sprint 05 Slice B contracts for the offsite database backup and isolated
 * restore. The target URL is parsed into PG* environment values, never passed
 * through pg_restore argv, so command logs cannot expose the database password.
 */

export const ACTIVE_PROJECT_REFS = [
  'bnxytinikttypaxixemw',
  'sjzhbssggonojtodcuzb',
] as const

export const OFFSITE_DUMP_KEY =
  'db-backups/bnxytinikttypaxixemw/20261201T231416Z-secure.dump'
export const OFFSITE_MANIFEST_KEY =
  'db-backups/bnxytinikttypaxixemw/20261201T231416Z-secure.manifest.json'

const SHA256_PATTERN = /^[a-f0-9]{64}$/
const DIRECT_SUPABASE_HOST = /^db\.([a-z0-9]+)\.supabase\.co$/
const POOLER_USER = /^postgres\.([a-z0-9]+)$/

export type BackupManifest = {
  source_project_ref: string
  backup_object_key: string
  bytes: number
  sha256: string
  created_at: string
  storage: 'private-create-only-r2; no object versioning'
}

export function buildBackupManifest(input: {
  sourceProjectRef: string
  bytes: number
  sha256: string
  createdAt: string
}): BackupManifest {
  if (input.sourceProjectRef.trim() === '') throw new Error('backup manifest requires a source project ref')
  if (!Number.isInteger(input.bytes) || input.bytes < 1) throw new Error('backup manifest requires a positive byte count')
  if (!SHA256_PATTERN.test(input.sha256)) throw new Error('backup manifest requires a lowercase SHA-256')
  if (input.createdAt.trim() === '') throw new Error('backup manifest requires a creation time')
  return {
    source_project_ref: input.sourceProjectRef,
    backup_object_key: OFFSITE_DUMP_KEY,
    bytes: input.bytes,
    sha256: input.sha256,
    created_at: input.createdAt,
    storage: 'private-create-only-r2; no object versioning',
  }
}

export function recoveryTargetRefFromDatabaseUrl(value: string): string {
  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    throw new Error('recovery target is not a valid PostgreSQL database URL')
  }
  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new Error('recovery target is not a PostgreSQL database URL')
  }
  if (['localhost', '127.0.0.1', '::1'].includes(parsed.hostname)) {
    throw new Error('recovery target must be an isolated Supabase database, not local')
  }

  const direct = DIRECT_SUPABASE_HOST.exec(parsed.hostname)
  if (direct) return direct[1]
  const pooler = POOLER_USER.exec(parsed.username)
  if (pooler && parsed.hostname.endsWith('.pooler.supabase.com')) return pooler[1]
  throw new Error('recovery target must identify a Supabase project ref')
}

export function postgresEnvironmentFromDatabaseUrl(value: string): {
  PGHOST: string
  PGPORT: string
  PGUSER: string
  PGPASSWORD: string
  PGDATABASE: string
} {
  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    throw new Error('recovery target is not a valid PostgreSQL database URL')
  }
  if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
    throw new Error('recovery target is not a PostgreSQL database URL')
  }
  const database = parsed.pathname.replace(/^\/+/, '')
  if (database.trim() === '') throw new Error('recovery target database name is required')
  return {
    PGHOST: parsed.hostname,
    PGPORT: parsed.port || '5432',
    PGUSER: decodeURIComponent(parsed.username),
    PGPASSWORD: decodeURIComponent(parsed.password),
    PGDATABASE: decodeURIComponent(database),
  }
}

export function assertIsolatedTarget(input: {
  targetRef: string
  databaseUrl: string
}): string {
  if ((ACTIVE_PROJECT_REFS as readonly string[]).includes(input.targetRef)) {
    throw new Error(`refusing active project as restore target: ${input.targetRef}`)
  }
  const urlRef = recoveryTargetRefFromDatabaseUrl(input.databaseUrl)
  if (urlRef !== input.targetRef) {
    throw new Error(`target ref ${input.targetRef} does not match database URL ref ${urlRef}`)
  }
  return input.targetRef
}

export type RestoreStage = {
  name: 'public-pre-data' | 'auth-users-data' | 'public-data' | 'public-post-data'
  args: string[]
}

/** The staged order proven against the disposable target. Never uses --clean. */
export function restoreStages(dumpPath: string, databaseName = 'postgres'): RestoreStage[] {
  if (dumpPath.trim() === '') throw new Error('restore requires a dump path')
  if (databaseName.trim() === '') throw new Error('restore requires a database name')
  const common = ['--no-owner', '--no-privileges', '--exit-on-error', '--dbname', databaseName]
  return [
    {
      name: 'public-pre-data',
      args: [...common, '--schema', 'public', '--section', 'pre-data', dumpPath],
    },
    {
      name: 'auth-users-data',
      args: [...common, '--schema', 'auth', '--table', 'users', '--data-only', dumpPath],
    },
    {
      name: 'public-data',
      args: [...common, '--schema', 'public', '--data-only', dumpPath],
    },
    {
      name: 'public-post-data',
      args: [...common, '--schema', 'public', '--section', 'post-data', dumpPath],
    },
  ]
}

export function parseRestoreList(list: string): {
  authUsers: boolean
  checkoutSessions: boolean
  sales: boolean
} {
  const authUsers = /\bTABLE DATA auth users\b/i.test(list)
  const checkoutSessions = /\bTABLE DATA public checkout_sessions\b/i.test(list)
  const sales = /\bTABLE DATA public sales\b/i.test(list)
  if (!authUsers) throw new Error('backup list is missing auth users table data')
  if (!checkoutSessions) throw new Error('backup list is missing public checkout_sessions table data')
  if (!sales) throw new Error('backup list is missing public sales table data')
  return { authUsers, checkoutSessions, sales }
}
