/**
 * Sprint 04 Slice E proof: export the one test sale, ledger and exact DB pack.
 * No Stripe calls. Refuses any target other than the isolated test project.
 */

import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const EXPECTED_REF = 'bnxytinikttypaxixemw'
const DSL_ID = 'ff316bf4-dce2-4160-b502-c89b58adf632'

function fail(message: string): never {
  throw new Error(message)
}

function decodeBytea(value: unknown): Buffer {
  if (typeof value !== 'string' || !value.startsWith('\\x')) fail('pack bytes are not PostgREST bytea')
  const hex = value.slice(2)
  if (hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) fail('pack bytea hex is malformed')
  return Buffer.from(hex, 'hex')
}

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  const evidenceDir = process.env.SPRINT04_EVIDENCE_DIR ?? ''
  if (!url.includes(EXPECTED_REF)) fail(`refusing database target: ${url || 'missing URL'}`)
  if (key === '') fail('SUPABASE_SERVICE_ROLE_KEY is required')
  if (evidenceDir === '') fail('SPRINT04_EVIDENCE_DIR is required')

  const db = createClient(url, key, { auth: { persistSession: false } })
  const { data: sales, error: saleError } = await db
    .from('sales')
    .select('id,dsl_id,user_id,printed_name,email,stake,amount,contract_id,stripe_session_id,checkout_session_id,executed_pack_pdf,executed_pack_pdf_hash,pds_hash,sa_hash,term_start,term_end,term_months,payment_model_at_sale,created_at')
    .eq('dsl_id', DSL_ID)
  if (saleError) fail(saleError.message)
  if (sales.length !== 1) fail(`expected exactly one sale, found ${sales.length}`)
  const sale = sales[0]

  const { data: dsl, error: dslError } = await db
    .from('dsls')
    .select('status,listed_stake,stake_remaining')
    .eq('id', DSL_ID)
    .single()
  if (dslError) fail(dslError.message)

  const { data: checkouts, error: checkoutError } = await db
    .from('checkout_sessions')
    .select('id,status,stake,stake_returned_at')
    .eq('dsl_id', DSL_ID)
  if (checkoutError) fail(checkoutError.message)

  const openHolds = checkouts.filter((row) => row.status === 'open' && row.stake_returned_at === null)
  const heldUnfulfilled = checkouts.filter(
    (row) => row.status === 'paid_unfulfilled' && row.stake_returned_at === null,
  )
  const sold = sales.reduce((sum, row) => sum + Number(row.stake), 0)
  const bytes = decodeBytea(sale.executed_pack_pdf)
  const hash = createHash('sha256').update(bytes).digest('hex')
  if (hash !== sale.executed_pack_pdf_hash) fail(`DB pack hash mismatch: ${hash}`)

  const tsv = [
    ['sale_id', 'contract_id', 'stripe_session_id', 'sold_stake', 'open_holds', 'held_paid_unfulfilled', 'listed_stake', 'remaining_stake', 'pack_bytes', 'pack_sha256'],
    [sale.id, sale.contract_id, sale.stripe_session_id, sold, openHolds.length, heldUnfulfilled.length, dsl.listed_stake, dsl.stake_remaining, bytes.length, hash],
  ]
    .map((row) => row.join('\t'))
    .join('\n')
  await writeFile(join(evidenceDir, 'slice-e-ledger.tsv'), `${tsv}\n`, { mode: 0o600 })
  await writeFile(join(evidenceDir, 'slice-e-executed-pack-db.pdf'), bytes, { mode: 0o600 })
  await writeFile(
    join(evidenceDir, 'slice-e-sale-export.json'),
    JSON.stringify(
      {
        sale: {
          id: sale.id,
          dslId: sale.dsl_id,
          userId: sale.user_id,
          printedName: sale.printed_name,
          email: sale.email,
          stake: sale.stake,
          amount: sale.amount,
          contractId: sale.contract_id,
          stripeSessionId: sale.stripe_session_id,
          checkoutSessionId: sale.checkout_session_id,
          executedPackPdfHash: sale.executed_pack_pdf_hash,
          pdsHash: sale.pds_hash,
          saHash: sale.sa_hash,
          termStart: sale.term_start,
          termEnd: sale.term_end,
          termMonths: sale.term_months,
          paymentModelAtSale: sale.payment_model_at_sale,
          createdAt: sale.created_at,
          packBytes: bytes.length,
          recomputedPackHash: hash,
        },
        ledger: {
          dslStatus: dsl.status,
          listedStake: dsl.listed_stake,
          soldStake: sold,
          openHolds: openHolds.length,
          heldPaidUnfulfilled: heldUnfulfilled.length,
          remainingStake: dsl.stake_remaining,
        },
      },
      null,
      2,
    ),
    { mode: 0o600 },
  )
  console.log(JSON.stringify({ ok: true, saleId: sale.id, contractId: sale.contract_id, hash, bytes: bytes.length, ledger: { listed: dsl.listed_stake, sold, openHolds: openHolds.length, heldPaidUnfulfilled: heldUnfulfilled.length, remaining: dsl.stake_remaining } }, null, 2))
}

main().catch((error) => {
  console.error('probe-e-ledger failed:', error instanceof Error ? error.message : String(error))
  process.exit(1)
})
