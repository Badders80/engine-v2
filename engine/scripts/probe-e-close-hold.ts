/** Slice E refusal: close_dsl must refuse while an open hold exists. */

import { createClient } from '@supabase/supabase-js'

const EXPECTED_REF = 'bnxytinikttypaxixemw'
const DSL_ID = 'ff316bf4-dce2-4160-b502-c89b58adf632'
const ACCOUNT_ID = '08071624-2c54-4afa-bcd4-19b6b67b7311'

function fail(message: string): never {
  throw new Error(message)
}

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  if (!url.includes(EXPECTED_REF)) fail(`refusing database target: ${url || 'missing URL'}`)
  if (key === '') fail('SUPABASE_SERVICE_ROLE_KEY is required')
  const db = createClient(url, key, { auth: { persistSession: false } })

  const { data: reserve, error: reserveError } = await db.rpc('reserve_checkout_stake', {
    p_dsl_id: DSL_ID,
    p_account_id: ACCOUNT_ID,
    p_printed_name: 'Sprint 04 Owner Test',
    p_email: 'sprint03.owner.20261201@example.com',
    p_horse_legal_name: 'Mulan The Brave (NZ)',
    p_stake: 0.5,
    p_amount_nzd: 162.5,
    p_executed_date: '2026-12-01',
    p_pds_markdown: '# Slice E close-hold PDS probe',
    p_sa_markdown: '# Slice E close-hold SA probe',
    p_pds_hash: 'c'.repeat(64),
    p_sa_hash: 'd'.repeat(64),
    p_ttl_seconds: 600,
  })
  if (reserveError || !reserve?.id) fail(`hold reservation failed: ${reserveError?.message}`)

  const { error: closeError } = await db.rpc('close_dsl', {
    p_dsl_id: DSL_ID,
    p_reason: 'Slice E refusal probe',
    p_closed_by: 'Sprint 04 probe',
  })
  if (closeError === null) fail('close_dsl unexpectedly succeeded with a live hold')

  const { data: releaseCount, error: releaseError } = await db.rpc('release_checkout_stake', {
    p_checkout_id: reserve.id,
    p_terminal: 'released',
  })
  if (releaseError || Number(releaseCount) !== 1) fail(`hold release failed: ${releaseError?.message}`)

  const { data: dsl, error: dslError } = await db
    .from('dsls')
    .select('status,listed_stake,stake_remaining')
    .eq('id', DSL_ID)
    .single()
  if (dslError) fail(dslError.message)

  console.log(JSON.stringify({
    ok: true,
    checkoutId: reserve.id,
    closeRefused: closeError.message,
    releaseCount: Number(releaseCount),
    finalLedger: dsl,
  }, null, 2))
}

main().catch((error) => {
  console.error('probe-e-close-hold failed:', error instanceof Error ? error.message : String(error))
  process.exit(1)
})
