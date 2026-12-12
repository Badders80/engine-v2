import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { toListing, type ListingRow } from '../src/lib/listings'

const APP_ROOT = fileURLToPath(new URL('..', import.meta.url))
const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url))
const read = (path: string) => readFileSync(join(APP_ROOT, path), 'utf8')

const ROW: ListingRow = {
  id: 'dsl-1',
  status: 'available',
  end_date: '2027-06-30',
  term_start: null,
  payment_model: 'subscription_float',
  close_style: 'fourteen_day',
  distribution_schedule: 'quarterly',
  investor_split: 75,
  listed_stake: 5,
  min_stake: 0.5,
  step: 0.5,
  stake_remaining: 4.5,
  retail_monthly_per_percent: 65,
  horses: {
    id: 'horse-1',
    slug: 'mulan-the-brave',
    legal_name: 'Mulan The Brave (NZ)',
    registered: true,
    image_count: 3,
    image_order: [1, 2, 3],
  },
  parties: {
    display_name: 'Stephen Gray Racing',
    company: 'Stephen Gray Racing (SGR)',
    location: 'Copper Belt Lodge, Awahuri, Palmerston North, NZ',
    bio: 'Stephen Gray Racing trains from Copper Belt Lodge.',
    achievements: 'More than 825 wins and six Group 1 races.',
    website: 'http://stephengrayracing.com/',
    x_url: 'javascript:alert(1)',
    facebook_url: 'https://www.facebook.com/stephengrayracing',
    instagram_url: null,
    links: [
      { url: 'https://loveracing.nz/RaceInfo/Trainers/141433/Profile.aspx', label: 'LoveRacing profile' },
      { url: 'javascript:alert(2)', label: 'Unsafe link' },
      { url: 'not a url', label: 'Malformed link' },
    ],
  },
}

describe('Slice E — public trainer profile', () => {
  it('maps only the approved trainer projection and safe official links', () => {
    const trainer = toListing(ROW).trainer

    expect(trainer).toEqual({
      displayName: 'Stephen Gray Racing',
      company: 'Stephen Gray Racing (SGR)',
      location: 'Copper Belt Lodge, Awahuri, Palmerston North, NZ',
      bio: 'Stephen Gray Racing trains from Copper Belt Lodge.',
      achievements: 'More than 825 wins and six Group 1 races.',
      links: [
        { label: 'Website', url: 'http://stephengrayracing.com/' },
        { label: 'Facebook', url: 'https://www.facebook.com/stephengrayracing' },
        { label: 'LoveRacing profile', url: 'https://loveracing.nz/RaceInfo/Trainers/141433/Profile.aspx' },
      ],
    })
    expect(Object.keys(trainer ?? {})).not.toContain('contact')
    expect(Object.keys(trainer ?? {})).not.toContain('other')
  })

  it('requests the trainer through the published DSL boundary with safe columns only', () => {
    const source = read('src/lib/listings.ts')
    expect(source).toContain('parties!dsls_trainer_id_fkey(')
    expect(source).toContain('display_name')
    expect(source).toContain('achievements')
    expect(source).toContain('links')
    expect(source).not.toContain('parties!dsls_trainer_id_fkey(id, contact')
    expect(source).not.toContain('parties!dsls_trainer_id_fkey(id, other')
  })

  it('defines a trainer-only column-limited database projection', () => {
    const migration = readFileSync(
      join(REPO_ROOT, 'supabase/migrations/00038_public_trainer_profile.sql'),
      'utf8',
    )
    expect(migration).toContain('create policy parties_read_public_trainer')
    expect(migration).toContain('to anon, authenticated')
    expect(migration).toContain('grant select (')
    expect(migration).toContain('display_name, company, location, website, bio, achievements')
    expect(migration).not.toMatch(/grant select \([^)]*contact/)
    expect(migration).not.toMatch(/grant select \([^)]*other/)
  })

  it('wires the profile into the horse page and Trainer tab', () => {
    const page = read('src/app/marketplace/[slug]/page.tsx')
    const tabs = read('src/components/HorseDetailsTabs.tsx')

    expect(page).toContain('trainer: primary.trainer')
    expect(tabs).toContain('trainer: PublicTrainerProfile | null')
    expect(tabs).toContain('details.trainer.displayName')
    expect(tabs).toContain('details.trainer.achievements')
    expect(tabs).toContain('details.trainer.links')
  })
})
