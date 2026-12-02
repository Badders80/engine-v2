/** Pure contracts for the Sprint 05 post-sale term-freeze probe. */

export const ACCEPTED_SALE_ID = 'c3bbb471-e1b8-4450-9de7-868bc3f8fcc3'
export const ACCEPTED_DSL_ID = 'ff316bf4-dce2-4160-b502-c89b58adf632'

export const SALE_SNAPSHOT_COLUMNS = [
  'id',
  'contract_id',
  'stake',
  'amount',
  'executed_pack_pdf_hash',
  'term_start',
  'term_end',
  'term_months',
] as const

function sqlLiteral(value: string): string {
  if (!/^[a-f0-9-]{36}$/i.test(value)) throw new Error(`invalid uuid literal: ${value}`)
  return `'${value}'`
}

export function saleSnapshotSql(saleId = ACCEPTED_SALE_ID): string {
  return `select ${SALE_SNAPSHOT_COLUMNS.join(', ')} from public.sales where id=${sqlLiteral(saleId)};`
}

export const SALES_MUTATION_PROBES = [
  {
    name: 'update-sale',
    sql: `update public.sales set stake=1 where id='${ACCEPTED_SALE_ID}';`,
  },
  {
    name: 'delete-sale',
    sql: `delete from public.sales where id='${ACCEPTED_SALE_ID}';`,
  },
  {
    name: 'truncate-sales',
    sql: 'truncate public.sales;',
  },
] as const

export function offerEditSql(dslId = ACCEPTED_DSL_ID): string {
  return `update public.dsls set distribution_schedule = distribution_schedule || ' (recovery probe)' where id=${sqlLiteral(dslId)};`
}

export function assertSaleSnapshotUnchanged(before: string, after: string): string {
  const left = before.trimEnd().split('\t')
  const right = after.trimEnd().split('\t')
  if (left.length !== SALE_SNAPSHOT_COLUMNS.length || right.length !== SALE_SNAPSHOT_COLUMNS.length) {
    throw new Error('sale snapshot has an unexpected field count')
  }
  for (let index = 0; index < SALE_SNAPSHOT_COLUMNS.length; index += 1) {
    if (left[index] !== right[index]) {
      const field = SALE_SNAPSHOT_COLUMNS[index]
      throw new Error(`sale snapshot changed at ${field}: ${left[index]} -> ${right[index]}`)
    }
  }
  return before
}
