import { describe, expect, it } from 'vitest'

import {
  SALES_MUTATION_PROBES,
  assertSaleSnapshotUnchanged,
  offerEditSql,
  saleSnapshotSql,
} from '../../src/lib/recovery/termFreeze'

const SALE_ID = 'c3bbb471-e1b8-4450-9de7-868bc3f8fcc3'
const DSL_ID = 'ff316bf4-dce2-4160-b502-c89b58adf632'
const SNAPSHOT = [
  SALE_ID,
  'ES-DSL-2026-900022',
  '0.50',
  '162.50',
  'b85360b0ea455abb7e429bb547a3c525ef17a29544ada29f7ebf706da63304bc',
  '2026-12-01',
  '2027-06-30',
  '7',
].join('\t')

describe('term-freeze sale snapshot', () => {
  it('selects the accepted contract, money, pack and term fields', () => {
    const sql = saleSnapshotSql(SALE_ID)
    for (const field of [
      'id',
      'contract_id',
      'stake',
      'amount',
      'executed_pack_pdf_hash',
      'term_start',
      'term_end',
      'term_months',
    ]) {
      expect(sql).toContain(field)
    }
    expect(sql).toContain(SALE_ID)
  })

  it('accepts an unchanged snapshot', () => {
    expect(assertSaleSnapshotUnchanged(SNAPSHOT, SNAPSHOT)).toEqual(SNAPSHOT)
  })

  it('names the field when the sale snapshot changes', () => {
    expect(() =>
      assertSaleSnapshotUnchanged(SNAPSHOT, SNAPSHOT.replace('162.50', '999.00')),
    ).toThrow(/amount/i)
  })
})

describe('append-only mutation probes', () => {
  it('covers update, delete and truncate against the sale', () => {
    expect(SALES_MUTATION_PROBES.map((probe) => probe.name)).toEqual([
      'update-sale',
      'delete-sale',
      'truncate-sales',
    ])
    expect(SALES_MUTATION_PROBES.map((probe) => probe.sql)).toEqual([
      expect.stringContaining(`update public.sales set stake=1 where id='${SALE_ID}'`),
      expect.stringContaining(`delete from public.sales where id='${SALE_ID}'`),
      'truncate public.sales;',
    ])
  })

  it('changes only the offer row and never the sale', () => {
    const sql = offerEditSql(DSL_ID)
    expect(sql).toContain('update public.dsls')
    expect(sql).toContain('distribution_schedule')
    expect(sql).toContain(DSL_ID)
    expect(sql).not.toContain('public.sales')
  })
})
