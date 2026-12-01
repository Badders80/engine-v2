/**
 * Sprint 04 Slice D inventory probe.
 *
 * Modes:
 *   concurrency  - 10 simultaneous 1.00% reservations, double-release and stale-late-sale proof
 *   hold-all     - reserve all 5.00% with holds for the full-allocation browser walk
 *   cleanup      - release every hold created by hold-all and require 5.00 / 5.00
 *
 * This probe never calls Stripe. It exercises the same service-role RPCs used by
 * checkout against the isolated cloud test target.
 */

import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const EXPECTED_REF = 'bnxytinikttypaxixemw'
const DSL_ID = 'ff316bf4-dce2-4160-b502-c89b58adf632'
const ACCOUNT_ID = '08071624-2c54-4afa-bcd4-19b6b67b7311'
const HORSE_NAME = 'Mulan The Brave (NZ)'
const MODE = process.argv[2] ?? 'concurrency'

function fail(message: string): never {
  throw new Error(message)
}

function database(): SupabaseClient {
  const url = process.env.SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  if (!url.includes(EXPECTED_REF)) fail(`refusing database target: ${url || 'missing URL'}`)
  if (key === '') fail('SUPABASE_SERVICE_ROLE_KEY is required')
  return createClient(url, key, { auth: { persistSession: false } })
}

function evidenceDir(): string {
  const dir = process.env.SPRINT04_EVIDENCE_DIR ?? ''
  if (dir === '') fail('SPRINT04_EVIDENCE_DIR is required')
  return dir
}

async function ledger(db: SupabaseClient) {
  const { data: dsl, error: dslError } = await db
    .from('dsls')
    .select('status,listed_stake,stake_remaining')
    .eq('id', DSL_ID)
    .single()
  if (dslError) fail(dslError.message)

  const { count: openHolds, error: holdError } = await db
    .from('checkout_sessions')
    .select('id', { count: 'exact', head: true })
    .eq('dsl_id', DSL_ID)
    .eq('status', 'open')
    .is('stake_returned_at', null)
  if (holdError) fail(holdError.message)

  const { count: sales, error: saleError } = await db
    .from('sales')
    .select('id', { count: 'exact', head: true })
    .eq('dsl_id', DSL_ID)
  if (saleError) fail(saleError.message)

  return {
    dslStatus: dsl.status,
    listedStake: Number(dsl.listed_stake),
    stakeRemaining: Number(dsl.stake_remaining),
    openHolds: openHolds ?? 0,
    sales: sales ?? 0,
  }
}

async function reserve(db: SupabaseClient, stake: number) {
  const { data, error } = await db.rpc('reserve_checkout_stake', {
    p_dsl_id: DSL_ID,
    p_account_id: ACCOUNT_ID,
    p_printed_name: 'Sprint 04 Owner Test',
    p_email: 'sprint03.owner.20261201@example.com',
    p_horse_legal_name: HORSE_NAME,
    p_stake: stake,
    p_amount_nzd: stake * 325,
    p_executed_date: '2026-12-01',
    p_pds_markdown: '# Slice D PDS probe',
    p_sa_markdown: '# Slice D SA probe',
    p_pds_hash: 'a'.repeat(64),
    p_sa_hash: 'b'.repeat(64),
    p_ttl_seconds: 600,
  })
  return { checkout: data as { id?: string } | null, error }
}

async function release(db: SupabaseClient, checkoutId: string) {
  const { data, error } = await db.rpc('release_checkout_stake', {
    p_checkout_id: checkoutId,
    p_terminal: 'released',
  })
  if (error) fail(error.message)
  return Number(data ?? 0)
}

async function runConcurrency(db: SupabaseClient) {
  const before = await ledger(db)
  if (before.stakeRemaining !== 5 || before.openHolds !== 0 || before.sales !== 0) {
    fail(`unexpected pre-state: ${JSON.stringify(before)}`)
  }

  const attempts = await Promise.all(Array.from({ length: 10 }, () => reserve(db, 1)))
  const successes = attempts
    .map((attempt) => attempt.checkout?.id)
    .filter((id): id is string => typeof id === 'string')
  const refusals = attempts.filter((attempt) => attempt.error !== null)

  if (successes.length !== 5 || refusals.length !== 5) {
    fail(`expected 5 reservations / 5 refusals, received ${successes.length} / ${refusals.length}`)
  }

  const held = await ledger(db)
  if (held.stakeRemaining !== 0 || held.openHolds !== 5) {
    fail(`concurrency ledger mismatch: ${JSON.stringify(held)}`)
  }

  const releases = await Promise.all(successes.map((id) => release(db, id)))
  if (releases.some((count) => count !== 1)) fail(`release mismatch: ${JSON.stringify(releases)}`)
  const secondRelease = await release(db, successes[0])
  const released = await ledger(db)
  if (secondRelease !== 0 || released.stakeRemaining !== 5 || released.openHolds !== 0) {
    fail(`double-release or restore mismatch: ${JSON.stringify({ secondRelease, released })}`)
  }

  const stale = await reserve(db, 0.5)
  if (stale.error || !stale.checkout?.id) fail(`stale reservation failed: ${stale.error?.message}`)
  const staleId = stale.checkout.id
  const { data: sourcePack, error: sourcePackError } = await db
    .from('checkout_sessions')
    .select('executed_pack_pdf,executed_pack_pdf_hash')
    .eq('id', 'c53e9bc6-82a8-465f-b79f-334d9c1e06c1')
    .single()
  if (sourcePackError || sourcePack.executed_pack_pdf === null) {
    fail(`audited executed pack unavailable: ${sourcePackError?.message ?? 'missing bytes'}`)
  }
  const { error: packAttachError } = await db
    .from('checkout_sessions')
    .update({
      contract_id: `ES-DSL-2026-${String(Date.now()).slice(-6)}`,
      executed_pack_pdf: sourcePack.executed_pack_pdf,
      executed_pack_pdf_hash: sourcePack.executed_pack_pdf_hash,
    })
    .eq('id', staleId)
  if (packAttachError) fail(`failed to attach probe pack: ${packAttachError.message}`)
  const { error: expireAtError } = await db
    .from('checkout_sessions')
    .update({ expires_at: new Date(Date.now() - 60_000).toISOString() })
    .eq('id', staleId)
  if (expireAtError) fail(expireAtError.message)
  const { data: expiredCount, error: sweepError } = await db.rpc('expire_checkout_stakes')
  if (sweepError || Number(expiredCount) < 1) fail(`expiry sweep failed: ${sweepError?.message}`)

  const { data: staleRow, error: staleReadError } = await db
    .from('checkout_sessions')
    .select('status,stake_returned_at')
    .eq('id', staleId)
    .single()
  if (staleReadError) fail(staleReadError.message)
  if (staleRow.status !== 'expired' || staleRow.stake_returned_at === null) {
    fail(`stale hold did not expire correctly: ${JSON.stringify(staleRow)}`)
  }

  const afterExpiry = await ledger(db)
  if (afterExpiry.stakeRemaining !== 5 || afterExpiry.openHolds !== 0) {
    fail(`stale expiry ledger mismatch: ${JSON.stringify(afterExpiry)}`)
  }

  const staleSession = `cs_probe_d_stale_${Date.now()}`
  const { data: lateSale, error: lateSaleError } = await db.rpc('record_sale_atomically', {
    p_checkout_id: staleId,
    p_stripe_session_id: staleSession,
    p_stripe_amount_total_cents: 16250,
    p_stripe_currency: 'nzd',
    p_stripe_identity_id: null,
  })
  if (lateSaleError) fail(lateSaleError.message)
  const lateOutcome = (lateSale as Array<{ outcome?: string; reason?: string }> | null)?.[0]
  if (lateOutcome?.outcome !== 'paid_unfulfilled') {
    fail(`late sale was not refused: ${JSON.stringify(lateOutcome)}`)
  }
  const afterLateSale = await ledger(db)
  if (afterLateSale.stakeRemaining !== 5 || afterLateSale.sales !== 0) {
    fail(`late sale changed the ledger: ${JSON.stringify(afterLateSale)}`)
  }

  return {
    mode: MODE,
    before,
    concurrency: {
      attempts: 10,
      successes: successes.length,
      refusals: refusals.length,
      heldLedger: held,
      releases,
      secondRelease,
      releasedLedger: released,
    },
    stale: {
      checkoutId: staleId,
      expiredCount: Number(expiredCount),
      row: staleRow,
      afterExpiry,
      sessionId: staleSession,
      lateOutcome: lateOutcome ?? null,
      afterLateSale,
    },
    final: await ledger(db),
  }
}

async function runHoldAll(db: SupabaseClient) {
  const before = await ledger(db)
  if (before.stakeRemaining !== 5 || before.openHolds !== 0 || before.sales !== 0) {
    fail(`unexpected pre-state: ${JSON.stringify(before)}`)
  }
  const attempts = await Promise.all(Array.from({ length: 5 }, () => reserve(db, 1)))
  const holds = attempts
    .map((attempt) => attempt.checkout?.id)
    .filter((id): id is string => typeof id === 'string')
  if (holds.length !== 5 || attempts.some((attempt) => attempt.error !== null)) {
    fail(`hold-all did not create five holds: ${JSON.stringify(attempts.map((a) => a.error?.message))}`)
  }
  const full = await ledger(db)
  if (full.stakeRemaining !== 0 || full.openHolds !== 5) {
    fail(`full allocation ledger mismatch: ${JSON.stringify(full)}`)
  }
  const refused = await reserve(db, 1)
  if (refused.error === null) fail('zero-capacity reservation was not refused')
  await writeFile(join(evidenceDir(), 'slice-d-full-holds.json'), JSON.stringify({ holds }, null, 2))
  return { mode: MODE, before, full, refused: refused.error.message, holds }
}

async function runCleanup(db: SupabaseClient) {
  const file = join(evidenceDir(), 'slice-d-full-holds.json')
  const parsed = JSON.parse(await readFile(file, 'utf8')) as { holds?: string[] }
  if (!Array.isArray(parsed.holds) || parsed.holds.length !== 5) {
    fail('slice-d-full-holds.json does not contain five holds')
  }
  const releases = await Promise.all(parsed.holds.map((id) => release(db, id)))
  const final = await ledger(db)
  if (releases.some((count) => count !== 1) || final.stakeRemaining !== 5 || final.openHolds !== 0 || final.sales !== 0) {
    fail(`cleanup mismatch: ${JSON.stringify({ releases, final })}`)
  }
  return { mode: MODE, releases, final }
}

async function main(): Promise<void> {
  const db = database()
  if (MODE === 'concurrency') console.log(JSON.stringify(await runConcurrency(db), null, 2))
  else if (MODE === 'hold-all') console.log(JSON.stringify(await runHoldAll(db), null, 2))
  else if (MODE === 'cleanup') console.log(JSON.stringify(await runCleanup(db), null, 2))
  else fail(`unknown mode: ${MODE}`)
}

main().catch((error) => {
  console.error('probe-d-inventory failed:', error instanceof Error ? error.message : String(error))
  process.exit(1)
})
