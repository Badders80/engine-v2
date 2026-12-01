/**
 * Slice E refusal 1 — oversell must be refused before any Stripe call.
 *
 * Usage (from engine/): pnpm exec tsx scripts/probe-e-oversell.ts
 * It calls the same reserve_checkout_stake path checkout uses, with
 * stake = remaining + 0.50, and exits 0 only when the DB refuses, the
 * remaining stake is unchanged and no checkout row is created.
 */
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

function loadLocalEnv(): void {
  try {
    for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
      const m = /^([A-Z0-9_]+)=(.*)$/.exec(line)
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^"|"$/g, '')
    }
  } catch {}
}

async function main(): Promise<void> {
  loadLocalEnv()
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required')
  if (!url.includes('bnxytinikttypaxixemw')) {
    throw new Error(`refusing non-test database target: ${url}`)
  }
  const db = createClient(url, key)

  const { data: dsl, error: dslError } = await db
    .from('dsls')
    .select('id, horse_id, listed_stake, stake_remaining')
    .eq('published', true)
    .limit(1)
    .maybeSingle()
  if (dslError || !dsl) throw new Error('no published dsl: ' + (dslError?.message ?? 'none'))
  const { data: sale, error: saleError } = await db
    .from('sales')
    .select('user_id, printed_name, email')
    .limit(1)
    .maybeSingle()
  if (saleError || !sale) throw new Error('no sale context: ' + (saleError?.message ?? 'none'))

  const { data: horse } = await db
    .from('horses')
    .select('legal_name')
    .eq('id', dsl.horse_id)
    .maybeSingle()
  if (!horse) throw new Error('no horse for the published dsl')

  const remaining = Number(dsl.stake_remaining)
  const attempted = remaining + 0.5
  const before = await db.from('checkout_sessions').select('id', { count: 'exact', head: true })

  const { error } = await db.rpc('reserve_checkout_stake', {
    p_dsl_id: dsl.id,
    p_account_id: sale.user_id,
    p_printed_name: sale.printed_name,
    p_email: sale.email,
    p_horse_legal_name: horse.legal_name,
    p_stake: attempted,
    p_amount_nzd: attempted * 65 * 5,
    p_executed_date: '2026-12-01',
    p_pds_markdown: '# PDS',
    p_sa_markdown: '# SA',
    p_pds_hash: 'a'.repeat(64),
    p_sa_hash: 'b'.repeat(64),
    p_ttl_seconds: 600,
  })

  const { data: afterDsl } = await db
    .from('dsls')
    .select('stake_remaining')
    .eq('id', dsl.id)
    .maybeSingle()
  const after = await db.from('checkout_sessions').select('id', { count: 'exact', head: true })

  const result = {
    attemptedStake: attempted,
    remainingBefore: remaining,
    remainingAfter: Number(afterDsl?.stake_remaining),
    checkoutsBefore: before.count ?? 0,
    checkoutsAfter: after.count ?? 0,
    refused: error !== null,
    reason: error?.message ?? null,
  }
  console.log(JSON.stringify(result, null, 2))

  if (!result.refused) throw new Error('oversell was NOT refused')
  if (result.remainingAfter !== result.remainingBefore) throw new Error('remaining stake changed on refusal')
  if (result.checkoutsAfter !== result.checkoutsBefore) throw new Error('a checkout row was created on refusal')
}

main().catch((error) => {
  console.error('probe-e-oversell failed:', error instanceof Error ? error.message : String(error))
  process.exit(1)
})
