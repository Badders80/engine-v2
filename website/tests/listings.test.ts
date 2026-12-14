import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import {
  DSL_STATUS_VALUES,
  MARKETPLACE_STATUS_RANK,
  sortForMarketplace,
  toListing,
  toProfileListing,
  type HorseProfilePublicationRow,
  type Listing,
  type ListingRow,
} from '../src/lib/listings'

// Hermetic by construction. Nothing here opens a connection and nothing imports
// a database driver: CI runs `pnpm test` with no database service at all, so the
// policies themselves are proven by the recorded probe in engine/OPERATIONS.md,
// not from here. What this file holds is the shape of the read layer and the two
// fences that are invisible at runtime.

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const SRC = join(APP_ROOT, 'src')
const LISTINGS = join(SRC, 'lib', 'listings.ts')
const MYSTABLE = join(SRC, 'lib', 'mystable.ts')
// The one file allowed to declare a status colour, because it is where the tokens
// are defined. Same exemption scripts/assert-design-tokens.sh already makes.
const THEME = join(SRC, 'app', 'globals.css')
// Step 6b-ii. The one component that owns the status mapping, and therefore the
// only file besides the theme that may name a status label or a status colour.
// Two fences below existed so 6b-ii could not inherit a half-built map; 6b-ii built
// the map, so each is narrowed to this single path rather than removed.
const STATUS_MODULE = join(SRC, 'lib', 'status.ts')
// DESIGN.md's purchase-sheet contract prescribes `bg-status-active` for a
// completed progress segment. The return figure is heading-coloured, so
// Step 1 no longer names `text-status-active`. The fence strips the sanctioned
// uses below before it scans; every other status key stays closed.
const PURCHASE_SHEET_STATUS_USES: Record<string, string[]> = {
  [join(SRC, 'components', 'purchase', 'PurchaseJourney.tsx')]: ['bg-status-active'],
  [join(SRC, 'components', 'purchase', 'purchaseUi.tsx')]: [
    'bg-status-pending/15',
    'bg-status-pending/10',
    'border-status-pending',
    'text-status-pending',
  ],
  [join(SRC, 'components', 'purchase', 'Step2Kyc.tsx')]: [
    'border-status-pending/40',
    'bg-status-pending/15',
    'bg-status-pending/10',
    'text-status-pending',
  ],
  [join(SRC, 'components', 'purchase', 'Step3Documents.tsx')]: [
    'border-status-active/40',
    'bg-status-active/10',
    'text-status-active',
  ],
  [join(SRC, 'components', 'purchase', 'Step4Checkout.tsx')]: [
    'border-status-pending/40',
    'bg-status-pending/15',
    'text-status-pending',
  ],
  [join(SRC, 'components', 'purchase', 'Step5Confirm.tsx')]: [
    'bg-status-active/15',
    'border-status-active',
    'text-status-active',
    'bg-status-pending/15',
    'text-status-pending',
  ],
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return sourceFiles(full)
    return /\.(ts|tsx|css)$/.test(entry.name) ? [full] : []
  })
}

const SOURCES = sourceFiles(SRC).map((path) => ({ path, text: readFileSync(path, 'utf8') }))

const ROW: ListingRow = {
  id: 'dsl-1',
  status: 'coming_soon',
  end_date: '2027-06-30',
  term_start: '2026-07-01',
  payment_model: 'upfront',
  close_style: 'fourteen_day',
  distribution_schedule: 'quarterly',
  investor_split: 70,
  listed_stake: 100,
  min_stake: 2.5,
  step: 0.1,
  stake_remaining: 62.5,
  retail_monthly_per_percent: 109,
  horses: {
    id: 'horse-1',
    slug: 'lady-ketchikan',
    legal_name: 'Lady Ketchikan',
    registered: true,
    image_count: 4,
    image_order: [3, 1, 4, 2],
    microchip: '985141001234567',
    life_number: 'NZ-2023-001234',
  },
}

describe('the listing projection', () => {
  it('maps a wire row onto the app shape', () => {
    expect(toListing(ROW)).toEqual({
      id: 'dsl-1',
      status: 'coming_soon',
      endDate: '2027-06-30',
      termStart: '2026-07-01',
      paymentModel: 'upfront',
      closeStyle: 'fourteen_day',
      distributionSchedule: 'quarterly',
      investorSplit: 70,
      listedStake: 100,
      minStake: 2.5,
      step: 0.1,
      stakeRemaining: 62.5,
      retailMonthlyPerPercent: 109,
      narrative: {
        aboutHorse: null,
        racingOutlook: null,
        raceExpectation: null,
      },
      horse: {
        id: 'horse-1',
        slug: 'lady-ketchikan',
        legalName: 'Lady Ketchikan',
        registered: true,
        imageCount: 4,
        imageOrder: [3, 1, 4, 2],
        microchip: '985141001234567',
        lifeNumber: 'NZ-2023-001234',
        foalingDate: null,
        sex: null,
        colour: null,
        breeder: null,
        sireName: null,
        damName: null,
        loveracingId: null,
        aboutHorse: null,
        racingOutlookAndPedigree: null,
        raceExpectation: null,
        raceRecord: null,
        pedigree: null,
      },
      trainer: null,
    })
  })

  it('carries status through verbatim rather than defaulting it', () => {
    // A value outside the four members must survive the projection so the caller
    // can fail loudly on it. Coercing it here would hide the error until a page
    // rendered the wrong state, which is the failure the design law forbids.
    expect(toListing({ ...ROW, status: 'something_else' }).status).toBe('something_else')
  })

  it('keeps every financial figure exactly as stored', () => {
    // The website never prices and never compiles: retail is a generated column,
    // read and never recomputed. Wholesale never reaches the public payload.
    const listing = toListing(ROW)
    expect(listing.retailMonthlyPerPercent).toBe(ROW.retail_monthly_per_percent)
  })

  it('maps a profile-only horse to Coming Soon without inventing a DSL', () => {
    const profile: HorseProfilePublicationRow = {
      horse_id: ROW.horses.id,
      status: 'coming_soon',
      published: true,
      horses: { ...ROW.horses, slug: 'lady-ketchikan' },
    }
    const listing = toProfileListing(profile)

    expect(listing.id).toBe('horse-profile:horse-1')
    expect(listing.status).toBe('coming_soon')
    expect(listing.horse.slug).toBe('lady-ketchikan')
    expect(listing.retailMonthlyPerPercent).toBeNull()
    expect(listing.investorSplit).toBeNull()
  })

  it('keeps historical completed records free of invented commercial terms', () => {
    const historical = toListing({
      ...ROW,
      status: 'completed',
      end_date: null,
      payment_model: null,
      close_style: null,
      investor_split: null,
      listed_stake: null,
      min_stake: null,
      step: null,
      stake_remaining: null,
      retail_monthly_per_percent: null,
    })

    expect(historical.endDate).toBeNull()
    expect(historical.retailMonthlyPerPercent).toBeNull()
    expect(historical.listedStake).toBeNull()
  })
})

type ListingOverrides = Omit<Partial<ListingRow>, 'horses'> & {
  horses?: Partial<ListingRow['horses']>
}

/** One Listing from the fixture row, changing only what a test names. */
function listing(overrides: ListingOverrides = {}): Listing {
  return toListing({
    ...ROW,
    ...overrides,
    horses: { ...ROW.horses, ...overrides.horses },
  })
}

describe('the marketplace order', () => {
  it('ranks every status the read layer can carry', () => {
    // Exhaustive by type, but this pins it: a fifth enum value added to the
    // database would fail here rather than silently sort to the end.
    expect(Object.keys(MARKETPLACE_STATUS_RANK).sort()).toEqual([...DSL_STATUS_VALUES].sort())
  })

  it('orders available, then coming soon, then fully allocated, then completed', () => {
    const unordered = ['completed', 'fully_allocated', 'coming_soon', 'available'].map(
      (status, index) => listing({ id: `dsl-${index}`, status, end_date: '2027-01-01' }),
    )

    expect(sortForMarketplace(unordered).map((item) => item.status)).toEqual([
      'available',
      'coming_soon',
      'fully_allocated',
      'completed',
    ])
  })

  it('breaks a status tie by the soonest end date, then by horse name', () => {
    const unordered = [
      listing({
        id: 'b',
        status: 'available',
        end_date: '2027-06-30',
        horses: { slug: 'zeta', legal_name: 'Zeta' },
      }),
      listing({
        id: 'a',
        status: 'available',
        end_date: '2027-01-31',
        horses: { slug: 'alpha', legal_name: 'Alpha' },
      }),
      listing({
        id: 'c',
        status: 'available',
        end_date: '2027-06-30',
        horses: { slug: 'beta', legal_name: 'Beta' },
      }),
      listing({
        id: 'd',
        status: 'available',
        end_date: '2027-01-31',
        horses: { slug: 'gamma', legal_name: 'Gamma' },
      }),
    ]

    expect(sortForMarketplace(unordered).map((item) => item.id)).toEqual(['a', 'd', 'c', 'b'])
  })

  it('orders undated completed records after dated completed records', () => {
    const unordered = [
      listing({ id: 'historical', status: 'completed', end_date: null }),
      listing({ id: 'dated', status: 'completed', end_date: '2026-11-30' }),
    ]

    expect(sortForMarketplace(unordered).map((item) => item.id)).toEqual(['dated', 'historical'])
  })

  it('throws on a status outside the four members rather than placing it', () => {
    // Same rule as the status map: an unrecognised value is an error, not a row
    // that quietly lands at the bottom of the grid.
    const unknown = { ...listing(), status: 'something_else' as unknown as Listing['status'] }

    expect(() => sortForMarketplace([unknown])).toThrow(/something_else/)
  })

  it('returns a new array and leaves the read layer in place', () => {
    const input = [
      listing({ id: 'b', status: 'completed' }),
      listing({ id: 'a', status: 'available' }),
    ]
    const before = [...input]

    const sorted = sortForMarketplace(input)

    expect(input).toEqual(before)
    expect(sorted).not.toBe(input)
  })
})

describe('the reads originate at dsls', () => {
  it('never reads a fenced table directly', () => {
    // `published` lives only on dsls. horses, trainers and owners are readable to
    // anon in full, so reaching them directly leaks unpublished and unregistered
    // rows. Every public read starts at dsls and embeds outward.
    // Step 8b narrows this fence by one path: `website/src/lib/mystable.ts` reads
    // the authenticated investor's own `accounts`, `sales` and `sale_followups`
    // rows (migrations 00009 and 00035; each has an *_read_own policy).
    const reads = SOURCES.flatMap(({ path, text }) =>
      [...text.matchAll(/\.from\(\s*['"]([a-z_]+)['"]/g)].map((match) => ({
        path,
        table: match[1],
      })),
    )

    expect(reads.length).toBeGreaterThan(0)
    for (const { path, table } of reads) {
      if (path === MYSTABLE) {
        expect(
          ['accounts', 'sales', 'sale_followups', 'sale_subscriptions'],
          `${path} reads disallowed table ${table}`,
        ).toContain(table)
      } else if (path === LISTINGS) {
        expect(
          ['dsls', 'horse_profile_publications'],
          `${path} reads disallowed table ${table}`,
        ).toContain(table)
      } else {
        expect(table, `${path} reads ${table} directly`).toBe('dsls')
      }
    }
  })

  it('reaches the horse by embedding rather than by a second query', () => {
    expect(readFileSync(LISTINGS, 'utf8')).toContain('horses!inner(')
  })

  it('holds the ruled order in one pure function, not in the query', () => {
    // The founder ruled the sequence 2026-10-20: available, coming_soon,
    // fully_allocated, completed. It lives in sortForMarketplace, where this suite
    // can grade it; a PostgREST `.order(` clause would be invisible from here.
    expect(readFileSync(LISTINGS, 'utf8')).not.toMatch(/\.order\(/)
  })

  it('opens no database connection', () => {
    for (const { path, text } of SOURCES) {
      const specs = [...text.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((match) => match[1])
      for (const spec of specs) {
        expect(spec, `${path} imports ${spec}`).not.toMatch(/(^|\/)(pg|postgres|postgresql)$/)
      }
    }
  })
})

describe('the fences that fail silently', () => {
  it('imports nothing from engine/', () => {
    for (const { path, text } of SOURCES) {
      const specs = [...text.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((match) => match[1])
      for (const spec of specs) {
        expect(spec, `${path} imports ${spec}`).not.toMatch(/(^|\/)engine\//)
      }
    }
  })

  it('holds no privileged credential', () => {
    for (const { path, text } of SOURCES) {
      expect(text, `${path} names a privileged credential`).not.toMatch(
        /SERVICE_ROLE|sb_secret_|service_role/,
      )
    }
  })

  it('renders a status label only in the status module', () => {
    // DESIGN.md applies uppercase in the component and keeps source strings in
    // sentence case, so the uppercase forms are the ones that matter. 6b-i held
    // this fence open for 6b-ii; the map now lives at src/lib/status.ts, so a
    // status label anywhere else means a second, competing map has appeared.
    const labels = ['COMING SOON', 'AVAILABLE', 'FULLY ALLOCATED', 'COMPLETED']
    for (const { path, text } of SOURCES) {
      if (path === STATUS_MODULE) continue
      for (const label of labels) {
        expect(text, `${path} carries the status label ${label}`).not.toContain(label)
      }
    }
  })

  it('carries a status colour or design status key only in the theme and the status module', () => {
    // globals.css declares --color-status-active/pending/closed; that is the token
    // file doing its job, and 6a put them there. src/lib/status.ts is the ruled
    // translation, which is where those keys are meant to be consumed. Anywhere
    // else, a status colour or a DESIGN.md status key means a component has grown
    // its own private map.
    const statusKeys = ['status-active', 'status-pending', 'status-closed', 'fully_subscribed', 'coming_soon_details']
    for (const { path, text } of SOURCES) {
      if (path === THEME || path === STATUS_MODULE) continue
      const allowed = PURCHASE_SHEET_STATUS_USES[path]
      const scanned = allowed === undefined
        ? text
        : allowed.reduce((rest, needle) => rest.split(needle).join(''), text)
      for (const key of statusKeys) {
        expect(scanned, `${path} carries ${key}`).not.toContain(key)
      }
    }
  })
})
