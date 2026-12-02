import { describe, expect, it } from 'vitest'

import {
  ACTIVE_PROJECT_REFS,
  OFFSITE_DUMP_KEY,
  OFFSITE_MANIFEST_KEY,
  assertIsolatedTarget,
  buildBackupManifest,
  parseRestoreList,
  postgresEnvironmentFromDatabaseUrl,
  recoveryTargetRefFromDatabaseUrl,
  restoreStages,
} from '../../src/lib/recovery/backup'

const SHA = 'aa3d8ddffdaad4ba5fcaab199bb545b1f6b3adc7926373a5e1c6bfaf85278a8f'
const TARGET = 'bsjxlazzmrjuuafefyle'
const TARGET_URL = `postgresql://postgres:secret@db.${TARGET}.supabase.co:5432/postgres`

describe('offsite backup identity', () => {
  it('uses fixed private object keys for the accepted dump and its manifest', () => {
    expect(OFFSITE_DUMP_KEY).toBe(
      'db-backups/bnxytinikttypaxixemw/20261201T231416Z-secure.dump',
    )
    expect(OFFSITE_MANIFEST_KEY).toBe(
      'db-backups/bnxytinikttypaxixemw/20261201T231416Z-secure.manifest.json',
    )
  })

  it('records the exact bytes, hash and lock-only storage identity', () => {
    expect(
      buildBackupManifest({
        sourceProjectRef: 'bnxytinikttypaxixemw',
        bytes: 1115691,
        sha256: SHA,
        createdAt: '2026-12-01T23:14:48Z',
      }),
    ).toEqual({
      source_project_ref: 'bnxytinikttypaxixemw',
      backup_object_key: OFFSITE_DUMP_KEY,
      bytes: 1115691,
      sha256: SHA,
      created_at: '2026-12-01T23:14:48Z',
      storage: 'private-create-only-r2; no object versioning',
    })
  })

  it('refuses an empty hash or impossible byte count', () => {
    expect(() =>
      buildBackupManifest({
        sourceProjectRef: 'bnxytinikttypaxixemw',
        bytes: 0,
        sha256: SHA,
        createdAt: '2026-12-01T23:14:48Z',
      }),
    ).toThrow(/byte/i)
    expect(() =>
      buildBackupManifest({
        sourceProjectRef: 'bnxytinikttypaxixemw',
        bytes: 1,
        sha256: 'not-a-hash',
        createdAt: '2026-12-01T23:14:48Z',
      }),
    ).toThrow(/sha-256/i)
  })
})

describe('isolated restore target', () => {
  it('extracts a project ref from a direct Supabase database URL', () => {
    expect(recoveryTargetRefFromDatabaseUrl(TARGET_URL)).toBe(TARGET)
  })

  it('extracts a project ref from a pooler username', () => {
    expect(
      recoveryTargetRefFromDatabaseUrl(
        `postgresql://postgres.${TARGET}:secret@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres`,
      ),
    ).toBe(TARGET)
  })

  it('refuses local, HTTP and malformed targets', () => {
    expect(() => recoveryTargetRefFromDatabaseUrl('postgresql://postgres:postgres@127.0.0.1:5432/postgres')).toThrow(/supabase/i)
    expect(() => recoveryTargetRefFromDatabaseUrl('http://db.example.supabase.co')).toThrow(/database url/i)
    expect(() => recoveryTargetRefFromDatabaseUrl('not a url')).toThrow(/database url/i)
  })

  it('refuses either active project even if the environment names it as the target', () => {
    for (const ref of ACTIVE_PROJECT_REFS) {
      expect(() =>
        assertIsolatedTarget({
          targetRef: ref,
          databaseUrl: `postgresql://postgres:secret@db.${ref}.supabase.co:5432/postgres`,
        }),
      ).toThrow(/active project/i)
    }
  })

  it('accepts a different ref whose URL resolves to the same ref', () => {
    expect(assertIsolatedTarget({ targetRef: TARGET, databaseUrl: TARGET_URL })).toBe(TARGET)
  })

  it('refuses a target ref that disagrees with the database URL', () => {
    expect(() =>
      assertIsolatedTarget({
        targetRef: 'differentref',
        databaseUrl: TARGET_URL,
      }),
    ).toThrow(/does not match/i)
  })
})

describe('restore command and dump contents', () => {
  it('encodes the proven four-stage restore order without --clean', () => {
    const stages = restoreStages('/tmp/offsite.dump', 'postgres')
    expect(stages.map((stage) => stage.name)).toEqual([
      'public-pre-data',
      'auth-users-data',
      'public-data',
      'public-post-data',
    ])
    expect(stages.map((stage) => stage.args)).toEqual([
      [
        '--no-owner',
        '--no-privileges',
        '--exit-on-error',
        '--dbname',
        'postgres',
        '--schema',
        'public',
        '--section',
        'pre-data',
        '/tmp/offsite.dump',
      ],
      [
        '--no-owner',
        '--no-privileges',
        '--exit-on-error',
        '--dbname',
        'postgres',
        '--schema',
        'auth',
        '--table',
        'users',
        '--data-only',
        '/tmp/offsite.dump',
      ],
      [
        '--no-owner',
        '--no-privileges',
        '--exit-on-error',
        '--dbname',
        'postgres',
        '--schema',
        'public',
        '--data-only',
        '/tmp/offsite.dump',
      ],
      [
        '--no-owner',
        '--no-privileges',
        '--exit-on-error',
        '--dbname',
        'postgres',
        '--schema',
        'public',
        '--section',
        'post-data',
        '/tmp/offsite.dump',
      ],
    ])
    expect(stages.flatMap((stage) => stage.args)).not.toContain('--clean')
  })

  it('requires the accepted tables in the dump list', () => {
    const list = [
      '420:4403; 0 16495 TABLE DATA auth users supabase_auth_admin',
      '424:4449; 0 67014 TABLE DATA public checkout_sessions postgres',
      '430:4448; 0 66970 TABLE DATA public sales postgres',
    ].join('\n')
    expect(parseRestoreList(list)).toEqual({
      authUsers: true,
      checkoutSessions: true,
      sales: true,
    })
  })

  it('fails when any required table is missing', () => {
    expect(() => parseRestoreList('430:4448; 0 66970 TABLE DATA public sales postgres')).toThrow(
      /auth users/i,
    )
  })
})

describe('PostgreSQL connection environment', () => {
  it('turns the target URL into PG* values without exposing them in argv', () => {
    expect(
      postgresEnvironmentFromDatabaseUrl(
        'postgresql://postgres.targetref:p%40ss@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres',
      ),
    ).toEqual({
      PGHOST: 'aws-0-ap-southeast-2.pooler.supabase.com',
      PGPORT: '6543',
      PGUSER: 'postgres.targetref',
      PGPASSWORD: 'p@ss',
      PGDATABASE: 'postgres',
    })
  })

  it('refuses a URL without a database name', () => {
    expect(() =>
      postgresEnvironmentFromDatabaseUrl('postgresql://postgres:pw@db.targetref.supabase.co:5432/'),
    ).toThrow(/database name/i)
  })
})
