// Sprint 06 Slice A — first/last capture with full_name as the document authority.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

const repoRoot = fileURLToPath(new URL('../../', import.meta.url))
const read = (path: string) => readFileSync(`${repoRoot}${path}`, 'utf8')

describe('name model migration', () => {
  const sql = read('supabase/migrations/00036_account_names.sql')

  it('adds first/last capture and makes full_name nullable', () => {
    expect(sql).toContain('add column if not exists first_name text not null default')
    expect(sql).toContain('add column if not exists last_name text not null default')
    expect(sql).toContain('alter column full_name drop not null')
  })

  it('backfills only exact two-token legacy names without rewriting full_name', () => {
    expect(sql).toContain("regexp_split_to_array(btrim(full_name), '\\s+')")
    expect(sql).toContain('cardinality(legacy_names.name_parts) = 2')
    expect(sql).toContain('set first_name = legacy_names.name_parts[1]')
    expect(sql).not.toMatch(/set\s+full_name\s*=/i)
  })

  it('accepts a signup with no name and never confirms at signup', () => {
    expect(sql).not.toContain("raise exception 'signup requires full_name")
    expect(sql).not.toContain("raw_user_meta_data->>'name'")
    expect(sql).toContain('legal_name_confirmed_at')
    expect(sql).toContain('null,')
  })

  it('uses explicit first/last then Google given/family claims', () => {
    expect(sql).toContain("raw_user_meta_data->>'first_name'")
    expect(sql).toContain("raw_user_meta_data->>'given_name'")
    expect(sql).toContain("raw_user_meta_data->>'last_name'")
    expect(sql).toContain("raw_user_meta_data->>'family_name'")
    expect(sql).toContain("resolved_first_name || ' ' || resolved_last_name")
  })

  it('keeps the schema gate in step with the migration', () => {
    const verifyDb = read('scripts/verify-db.sh')
    expect(verifyDb).toContain('EXPECTED_SCHEMA="00039"')
  })
})
