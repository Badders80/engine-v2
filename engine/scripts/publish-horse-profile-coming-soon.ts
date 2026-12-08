/**
 * Publish an existing registered horse profile as Coming Soon without a DSL.
 *
 *   pnpm exec tsx scripts/publish-horse-profile-coming-soon.ts  *     --horse "Lady Ketchikan (NZ)"  *     --operator Owner
 */

import { createClient } from '@supabase/supabase-js'

function arg(name: string): string | null {
  const prefix = `--${name}=`
  const inline = process.argv.find((value) => value.startsWith(prefix))
  if (inline !== undefined) return inline.slice(prefix.length).trim() || null
  const index = process.argv.indexOf(`--${name}`)
  return index >= 0 ? process.argv[index + 1]?.trim() || null : null
}

async function main(): Promise<void> {
  const url = process.env.SUPABASE_URL ?? ''
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
  const horseName = arg('horse')
  const operator = arg('operator') ?? 'Owner'
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required')
  if (!horseName) throw new Error('--horse "Legal Name" is required')

  const db = createClient(url, key, { auth: { persistSession: false } })
  const { data: horse, error: horseError } = await db
    .from('horses')
    .select('id,legal_name')
    .eq('legal_name', horseName)
    .maybeSingle()
  if (horseError) throw new Error(`${horseName}: ${horseError.message}`)
  if (!horse) throw new Error(`${horseName}: horse not found`)

  const { data: publication, error: publishError } = await db.rpc(
    'publish_horse_profile_coming_soon',
    { p_horse_id: horse.id, p_published_by: operator },
  )
  if (publishError) throw new Error(`${horseName}: ${publishError.message}`)
  if (!publication) throw new Error(`${horseName}: database returned no publication`)

  console.log(
    JSON.stringify(
      {
        ok: true,
        horse: horse.legal_name,
        horseId: horse.id,
        status: publication.status,
        published: publication.published,
        publishedAt: publication.published_at,
      },
      null,
      2,
    ),
  )
}

main().catch((error) => {
  console.error(
    'publish-horse-profile-coming-soon failed:',
    error instanceof Error ? error.message : String(error),
  )
  process.exit(1)
})
