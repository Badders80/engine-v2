/**
 * The public read layer. PLAN.md step 6b-i.
 *
 * One rule shapes this whole file. `published` lives only on `dsls`, so every
 * read starts there and reaches the horse by embedding it — a join outward. The
 * horses table is readable to anon by design (migration 00009), including
 * unregistered and unpublished rows, so reading it directly would leak them.
 * scripts/assert-read-policies.sh fails the build if a direct read reappears.
 *
 * Status crosses this boundary raw. The database enum value is carried verbatim
 * as a four-member union; there is no translation table, no label, and no
 * colour here. Mapping the enum onto the design vocabulary is step 6b-ii's job,
 * and keeping it out of this file is what makes the two steps separable.
 *
 * Ordering is applied by `sortForMarketplace` and nowhere else. The query holds
 * no server-side order clause, so the ruled sequence is one pure function this
 * suite can see rather than a PostgREST clause no test can reach.
 */

import { createReadClient } from './supabaseRead'

export const DSL_STATUS_VALUES = [
  'coming_soon',
  'available',
  'fully_allocated',
  'completed',
] as const

export type DslStatus = (typeof DSL_STATUS_VALUES)[number]

export type PedigreeNode = {
  path: string
  generation: 0 | 1 | 2 | 3
  name: string
  horseId: string
  sourceUrl: string
}

export type PedigreeSnapshot = {
  version: number
  source: string
  rootHorseId: string
  sourceUrl: string
  retrievedAt: string
  nodes: PedigreeNode[]
}

export type RaceSummary = {
  source?: string
  sourceHorseId?: string
  retrievedAt?: string
  starts: number
  wins: number
  seconds: number
  thirds: number
  stakesNzd: number
}

export type RaceResultLine = {
  date?: string
  race?: string
  venue?: string
  distance?: number | string | null
  result?: number | string | null
}

export type RaceRecord = {
  summary?: RaceSummary | null
  resultLines?: RaceResultLine[]
}


export type PublicTrainerLink = {
  label: string
  url: string
}

export type PublicTrainerProfile = {
  displayName: string
  company: string | null
  location: string | null
  bio: string | null
  achievements: string | null
  links: PublicTrainerLink[]
}

type PublicPartyRow = {
  display_name: string
  company: string | null
  location: string | null
  website: string | null
  bio: string | null
  achievements: string | null
  x_url: string | null
  facebook_url: string | null
  instagram_url: string | null
  links: unknown
}

/** The shape PostgREST returns for the select below. Not exported: callers take a Listing. */
export type HorseProfilePublicationRow = {
  horse_id: string
  status: string
  published: boolean
  horses: ListingRow['horses']
}

export type ListingRow = {
  id: string
  status: string
  end_date: string | null
  term_start: string | null
  payment_model: string | null
  close_style: string | null
  distribution_schedule: string | null
  investor_split: number | null
  listed_stake: number | null
  min_stake: number | null
  step: number | null
  stake_remaining: number | null
  retail_monthly_per_percent: number | null
  narrative_about_horse?: string | null
  narrative_racing_outlook?: string | null
  narrative_race_expectation?: string | null
  parties?: PublicPartyRow | null
  horses: {
    id: string
    slug: string
    legal_name: string
    registered: boolean
    image_count: number
    image_order: number[]
    microchip?: string | null
    life_number?: string | null
    foaling_date?: string | null
    sex?: string | null
    colour?: string | null
    breeder?: string | null
    sire_name?: string | null
    dam_name?: string | null
    loveracing_id?: string | null
    about_horse?: string | null
    racing_outlook_and_pedigree?: string | null
    race_expectation?: string | null
    race_record?: RaceRecord | null
    pedigree?: PedigreeSnapshot | null
  }
}

export type Listing = {
  id: string
  status: DslStatus
  endDate: string | null
  termStart: string | null
  paymentModel: string | null
  closeStyle: string | null
  distributionSchedule: string | null
  investorSplit: number | null
  listedStake: number | null
  minStake: number | null
  step: number | null
  stakeRemaining: number | null
  retailMonthlyPerPercent: number | null
  narrative: {
    aboutHorse: string | null
    racingOutlook: string | null
    raceExpectation: string | null
  }
  horse: {
    id: string
    slug: string
    legalName: string
    registered: boolean
    imageCount: number
    imageOrder: number[]
    microchip: string | null
    lifeNumber: string | null
    foalingDate: string | null
    sex: string | null
    colour: string | null
    breeder: string | null
    sireName: string | null
    damName: string | null
    loveracingId: string | null
    aboutHorse: string | null
    racingOutlookAndPedigree: string | null
    raceExpectation: string | null
    raceRecord: RaceRecord | null
    pedigree: PedigreeSnapshot | null
  }
  trainer: PublicTrainerProfile | null
}

/**
 * The one query shape in this app. It starts at `dsls`, filters on `published`,
 * and embeds the horse. `!inner` is required so that filtering on the embedded
 * horse's slug also constrains the parent row rather than returning a DSL with
 * a null horse.
 */
const HORSE_EMBED_SELECT =
  'horses!inner(id, slug, legal_name, registered, image_count, image_order, microchip, life_number, foaling_date, sex, colour, breeder, sire_name, dam_name, loveracing_id, about_horse, racing_outlook_and_pedigree, race_expectation, race_record, pedigree)'

const LISTING_SELECT = [
  'id',
  'status',
  'end_date',
  'term_start',
  'payment_model',
  'close_style',
  'distribution_schedule',
  'investor_split',
  'listed_stake',
  'min_stake',
  'step',
  'stake_remaining',
  'retail_monthly_per_percent',
  'narrative_about_horse',
  'narrative_racing_outlook',
  'narrative_race_expectation',
  'parties!dsls_trainer_id_fkey(display_name, company, location, website, bio, achievements, x_url, facebook_url, instagram_url, links)',
  HORSE_EMBED_SELECT,
].join(', ')

const PROFILE_SELECT = ['horse_id', 'status', 'published', HORSE_EMBED_SELECT].join(', ')

function textOrNull(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

function safeHttpUrl(value: unknown): string | null {
  const text = textOrNull(value)
  if (text === null) return null
  try {
    const url = new URL(text)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

function publicTrainerLinks(party: PublicPartyRow): PublicTrainerLink[] {
  const links: PublicTrainerLink[] = []
  const seen = new Set<string>()
  const add = (label: string, rawUrl: unknown) => {
    const url = safeHttpUrl(rawUrl)
    if (url === null || seen.has(url)) return
    seen.add(url)
    links.push({ label, url })
  }

  add('Website', party.website)
  add('X', party.x_url)
  add('Facebook', party.facebook_url)
  add('Instagram', party.instagram_url)

  if (Array.isArray(party.links)) {
    for (const entry of party.links) {
      if (typeof entry !== 'object' || entry === null) continue
      const candidate = entry as { label?: unknown; url?: unknown }
      const url = safeHttpUrl(candidate.url)
      if (url === null) continue
      const label = textOrNull(candidate.label) ?? new URL(url).hostname
      add(label, url)
    }
  }

  return links
}

function toPublicTrainerProfile(party: PublicPartyRow | null | undefined): PublicTrainerProfile | null {
  const displayName = textOrNull(party?.display_name)
  if (party === null || party === undefined || displayName === null) return null
  return {
    displayName,
    company: textOrNull(party.company),
    location: textOrNull(party.location),
    bio: textOrNull(party.bio),
    achievements: textOrNull(party.achievements),
    links: publicTrainerLinks(party),
  }
}

/**
 * Pure. Maps the wire row onto the app's shape and does nothing else: no
 * defaulting, no coercion, no status translation. A value outside the four
 * members is carried through as-is so the caller can fail loudly on it.
 */
function toPublicHorse(horses: ListingRow['horses']): Listing['horse'] {
  return {
    id: horses.id,
    slug: horses.slug,
    legalName: horses.legal_name,
    registered: horses.registered,
    imageCount: horses.image_count,
    imageOrder: horses.image_order,
    microchip: horses.microchip ?? null,
    lifeNumber: horses.life_number ?? null,
    foalingDate: horses.foaling_date ?? null,
    sex: horses.sex ?? null,
    colour: horses.colour ?? null,
    breeder: horses.breeder ?? null,
    sireName: horses.sire_name ?? null,
    damName: horses.dam_name ?? null,
    loveracingId: horses.loveracing_id ?? null,
    aboutHorse: horses.about_horse ?? null,
    racingOutlookAndPedigree: horses.racing_outlook_and_pedigree ?? null,
    raceExpectation: horses.race_expectation ?? null,
    raceRecord: horses.race_record ?? null,
    pedigree: horses.pedigree ?? null,
  }
}

export function toListing(row: ListingRow): Listing {
  return {
    id: row.id,
    status: row.status as DslStatus,
    endDate: row.end_date,
    termStart: row.term_start,
    paymentModel: row.payment_model,
    closeStyle: row.close_style,
    distributionSchedule: row.distribution_schedule,
    investorSplit: row.investor_split,
    listedStake: row.listed_stake,
    minStake: row.min_stake,
    step: row.step,
    stakeRemaining: row.stake_remaining,
    retailMonthlyPerPercent: row.retail_monthly_per_percent,
    narrative: {
      aboutHorse: row.narrative_about_horse ?? null,
      racingOutlook: row.narrative_racing_outlook ?? null,
      raceExpectation: row.narrative_race_expectation ?? null,
    },
    horse: toPublicHorse(row.horses),
    trainer: toPublicTrainerProfile(row.parties),
  }
}

/**
 * A profile-only Coming Soon horse has no DSL and therefore no commercial terms.
 * The synthetic id is deliberately not a DSL id and can never seed checkout.
 */
export function toProfileListing(row: HorseProfilePublicationRow): Listing {
  return {
    id: `horse-profile:${row.horses.id}`,
    status: 'coming_soon',
    endDate: null,
    termStart: null,
    paymentModel: null,
    closeStyle: null,
    distributionSchedule: null,
    investorSplit: null,
    listedStake: null,
    minStake: null,
    step: null,
    stakeRemaining: null,
    retailMonthlyPerPercent: null,
    narrative: {
      aboutHorse: null,
      racingOutlook: null,
      raceExpectation: null,
    },
    horse: toPublicHorse(row.horses),
    trainer: null,
  }
}

/**
 * The ruled marketplace order. Founder ruling 2026-10-20.
 *
 * Ranked by status, most buyable first, and keyed on the database enum — the
 * value `Listing.status` already carries — so no design key and no label enters
 * the read layer. `fully_allocated` precedes `completed` because a fully
 * subscribed offer is still a live record of the horse; `completed` is terminal.
 */
export const MARKETPLACE_STATUS_RANK: Record<DslStatus, number> = {
  available: 0,
  coming_soon: 1,
  fully_allocated: 2,
  completed: 3,
}

/**
 * The rank of a status, or an error. A value outside the four members is a
 * translation failure rather than an ordering question: the design law makes an
 * unrecognised status an error, so it throws here too instead of sorting to an
 * arbitrary place.
 */
export function marketplaceRank(status: string): number {
  const rank = (MARKETPLACE_STATUS_RANK as Record<string, number | undefined>)[status]
  if (rank === undefined) {
    throw new Error(`No marketplace rank for DSL status: ${status}`)
  }
  return rank
}

/**
 * The marketplace grid's order, and the only place it is applied. Pure, and it
 * returns a new array: the read layer's rows are never rearranged in place.
 *
 * Within a status rank the soonest-closing offer comes first (`end_date`
 * ascending). Ties fall back to the horse's legal name, then to the DSL id, so
 * the order is total even when two rows share a status, a date and a name. The
 * sitemap is deliberately unaffected — it consumes `listPublishedListings()`
 * directly, and a sitemap has no order to rule.
 */
export function sortForMarketplace(listings: Listing[]): Listing[] {
  // Validate before sorting. A comparator only runs when there are two or more
  // rows, so a lone unrecognised status would otherwise reach the grid
  // unchallenged — and the design law makes that value an error, not a row.
  for (const listing of listings) marketplaceRank(listing.status)

  return [...listings].sort((a, b) => {
    const byRank = marketplaceRank(a.status) - marketplaceRank(b.status)
    if (byRank !== 0) return byRank

    if (a.endDate !== b.endDate) {
      if (a.endDate === null) return 1
      if (b.endDate === null) return -1
      return a.endDate < b.endDate ? -1 : 1
    }

    const byName = a.horse.legalName.localeCompare(b.horse.legalName)
    if (byName !== 0) return byName

    return a.id.localeCompare(b.id)
  })
}

/** Every published DSL, Coming Soon included. Unpublished rows are absent by policy. */
export async function listPublishedListings(): Promise<Listing[]> {
  const { data, error } = await createReadClient()
    .from('dsls')
    .select(LISTING_SELECT)
    .eq('published', true)

  if (error) {
    throw new Error(`listPublishedListings failed: ${error.message}`)
  }

  return (data as unknown as ListingRow[]).map(toListing)
}

/** Published horse profiles that are Coming Soon without a DSL. */
export async function listPublishedHorseProfiles(): Promise<Listing[]> {
  const { data, error } = await createReadClient()
    .from('horse_profile_publications')
    .select(PROFILE_SELECT)
    .eq('published', true)

  if (error) {
    throw new Error(`listPublishedHorseProfiles failed: ${error.message}`)
  }

  return (data as unknown as HorseProfilePublicationRow[]).map(toProfileListing)
}

/**
 * The public catalogue: DSL listings first, then profile-only Coming Soon
 * records whose horse does not already have a published DSL on the page.
 */
export async function listPublishedCatalogEntries(): Promise<Listing[]> {
  const [dslListings, profileListings] = await Promise.all([
    listPublishedListings(),
    listPublishedHorseProfiles(),
  ])
  const dslHorseIds = new Set(dslListings.map((listing) => listing.horse.id))
  return [...dslListings, ...profileListings.filter((listing) => !dslHorseIds.has(listing.horse.id))]
}

/**
 * Every published DSL on the horse named by `slug`.
 *
 * Plural on purpose. `PLAN.md:297` rules that a horse may carry more than one DSL
 * and that the public URL is one page per horse, so the page needs all of them: a
 * reader returning the first row would silently drop a published offering. The
 * unique constraint on `dsls` is `(horse_id, end_date)`, not `horse_id`, so a
 * second row is a legal state rather than a data error. An empty array means the
 * slug names nothing published, and the caller decides that is a 404.
 */
export async function getListingsBySlug(slug: string): Promise<Listing[]> {
  const client = createReadClient()
  const { data, error } = await client
    .from('dsls')
    .select(LISTING_SELECT)
    .eq('published', true)
    .eq('horses.slug', slug)

  if (error) {
    throw new Error(`getListingsBySlug failed: ${error.message}`)
  }

  const dslListings = (data as unknown as ListingRow[]).map(toListing)
  if (dslListings.length > 0) return dslListings

  const { data: profiles, error: profileError } = await client
    .from('horse_profile_publications')
    .select(PROFILE_SELECT)
    .eq('published', true)
    .eq('horses.slug', slug)

  if (profileError) {
    throw new Error(`getListingsBySlug profile lookup failed: ${profileError.message}`)
  }

  return (profiles as unknown as HorseProfilePublicationRow[]).map(toProfileListing)
}
