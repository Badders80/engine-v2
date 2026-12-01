/** Slice E refusal: UPDATE and DELETE on sales must be refused. */

import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const EXPECTED_REF = 'bnxytinikttypaxixemw'
const DSL_ID = 'ff316bf4-dce2-4160-b502-c89b58adf632'

function fail(message: string): never {
  throw new Error(message)
}

function decodeBytea(value: unknown): Buffer {
  if (typeof value !== 'string' || !value.startsWith('\\x')) fail('pack bytes are not bytea')
  return Buffer.from(value.slice(2), 'hex')
}

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  if (!url.includes(EXPECTED_REF)) fail(`refusing database target: ${url || 'missing URL'}`)
  if (key === '') fail('SUPABASE_SERVICE_ROLE_KEY is required')
  const db = createClient(url, key, { auth: { persistSession: false } })

  const { data: before, error: beforeError } = await db
    .from('sales')
    .select('id,printed_name,contract_id,executed_pack_pdf,executed_pack_pdf_hash')
    .eq('dsl_id', DSL_ID)
    .single()
  if (beforeError) fail(beforeError.message)
  const beforeHash = createHash('sha256').update(decodeBytea(before.executed_pack_pdf)).digest('hex')

  const update = await db.from('sales').update({ printed_name: 'TAMPER' }).eq('id', before.id).select('id')
  const remove = await db.from('sales').delete().eq('id', before.id).select('id')
  if (update.error === null) fail('sales UPDATE unexpectedly succeeded')
  if (remove.error === null) fail('sales DELETE unexpectedly succeeded')

  const { data: after, error: afterError } = await db
    .from('sales')
    .select('id,printed_name,contract_id,executed_pack_pdf,executed_pack_pdf_hash')
    .eq('id', before.id)
    .single()
  if (afterError) fail(afterError.message)
  const afterHash = createHash('sha256').update(decodeBytea(after.executed_pack_pdf)).digest('hex')
  if (after.printed_name !== before.printed_name || afterHash !== beforeHash) {
    fail('sale changed after refused mutations')
  }

  console.log(JSON.stringify({
    ok: true,
    saleId: before.id,
    updateRefused: update.error.message,
    deleteRefused: remove.error.message,
    unchangedName: after.printed_name,
    unchangedPackHash: afterHash,
  }, null, 2))
}

main().catch((error) => {
  console.error('probe-e-mutation failed:', error instanceof Error ? error.message : String(error))
  process.exit(1)
})
