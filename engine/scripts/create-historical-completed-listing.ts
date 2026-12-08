/**
 * Publish retired horses as completed historical public records.
 *
 * This is the only permitted exception to the normal DSL lifecycle: the horse
 * raced and retired before a DSL record existed. It creates no commercial
 * terms, no buy path and no sale. The database function is service-role only.
 *
 *   pnpm exec tsx scripts/create-historical-completed-listing.ts  *     --operator Owner  *     --horse "Prudentia (NZ)"  *     --horse "First Gear (NZ)"
 */

import { createClient } from '@supabase/supabase-js'

function arg(name: string): string | null {
  const prefix = `--${name}=`
  const inline = process.argv.find((value) => value.startsWith(prefix))
  if (inline !== undefined) return inline.slice(prefix.length).trim() || null
  const index = process.argv.indexOf(`--${name}`)
  return index >= 0 ? process.argv[index + 1]?.trim() || null : null
}

function args(name: string): string[] {
  const values: string[] = []
  for (let index = 0; index < process.argv.length; index += 1) {
    if (process.argv[index] !== `--${name}`) continue
    const value = process.argv[index + 1]?.trim()
    if (value) values.push(value)
  }
  return values
}

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  const operator = arg('operator') ?? 'Owner'
  const horses = args('horse')
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required')
  if (horses.length === 0) throw new Error('at least one --horse "Legal Name" is required')

  const db = createClient(url, key, { auth: { persistSession: false } })
  const results: Array<{
    horse: string
    dslId: string
    status: string
    published: boolean
    note: string
  }> = []

  for (const horseName of horses) {
    const { data: horse, error: horseError } = await db
      .from('horses')
      .select('id,legal_name')
      .eq('legal_name', horseName)
      .maybeSingle()
    if (horseError) throw new Error(`${horseName}: ${horseError.message}`)
    if (!horse) throw new Error(`${horseName}: horse not found`)

    const note = `Historical completed listing: ${horseName} raced and was retired before the DSL catalogue existed. Imported by the Owner on 2026-12-08 as a completed public record without commercial terms or an executed DSL.`
    const { data: dsl, error: dslError } = await db.rpc('create_historical_completed_listing', {
      p_horse_id: horse.id,
      p_note: note,
      p_closed_by: operator,
    })
    if (dslError) throw new Error(`${horseName}: ${dslError.message}`)
    if (!dsl) throw new Error(`${horseName}: database returned no DSL`)

    results.push({
      horse: horseName,
      dslId: String(dsl.id),
      status: String(dsl.status),
      published: Boolean(dsl.published),
      note,
    })
  }

  console.log(JSON.stringify({ ok: true, results }, null, 2))
}

main().catch((error) => {
  console.error(
    'create-historical-completed-listing failed:',
    error instanceof Error ? error.message : String(error),
  )
  process.exit(1)
})
