import { describe, expect, it } from 'vitest'

import {
  ARCHIVE_MANIFEST_KEYS,
  PINNED_HISTORICAL_PACK_FILES,
  archiveConfigFromEnv,
  archiveKeysFor,
  assertAcceptedArchiveSourceUrl,
  buildArchiveManifest,
  parseTemplateChecksums,
  projectRefFromSupabaseUrl,
  storeExactObject,
  templateFilesForPack,
  type ArchiveObjectStore,
} from '../../src/lib/legal/archive'

const CONTRACT_ID = 'ES-DSL-2026-900022'
const SALE_ID = 'c3bbb471-e1b8-4450-9de7-868bc3f8fcc3'
const PDF_SHA256 = 'b85360b0ea455abb7e429bb547a3c525ef17a29544ada29f7ebf706da63304bc'
const FILES = {
  'PDS.template.md': '7a519d225ed987be4639b56a7480d6b372db31d343c099c1bf8ae0b4fa214cd3',
  'SA.template.md': '05ab0dd85ab3fcf7c5689440fc754b00c5bc9e8c23a2d0d28b6ab8299ce4a178',
}

function memoryStore(initial: Record<string, Uint8Array> = {}): ArchiveObjectStore & {
  objects: Map<string, Uint8Array>
  puts: string[]
} {
  const objects = new Map(Object.entries(initial))
  const puts: string[] = []
  return {
    objects,
    puts,
    async get(key) {
      return objects.get(key) ?? null
    },
    async putOnce(key, body) {
      if (objects.has(key)) return 'exists'
      objects.set(key, body)
      puts.push(key)
      return 'created'
    },
  }
}

describe('private archive identity', () => {
  it('names the pack by the accepted hash and the manifest once per contract', () => {
    expect(archiveKeysFor(CONTRACT_ID, PDF_SHA256)).toEqual({
      pack: `legal/${CONTRACT_ID}/${PDF_SHA256}.pdf`,
      manifest: `legal/${CONTRACT_ID}/manifest.json`,
    })
  })

  it('refuses a malformed contract or hash before constructing a key', () => {
    expect(() => archiveKeysFor('ES-DSL-26-1', PDF_SHA256)).toThrow(/contract id/i)
    expect(() => archiveKeysFor(CONTRACT_ID, PDF_SHA256.toUpperCase())).toThrow(/sha-256/i)
    expect(() => archiveKeysFor(CONTRACT_ID, 'abc')).toThrow(/sha-256/i)
  })
})

describe('six-field archive manifest', () => {
  it('contains exactly the model fields and the external pack key', () => {
    const manifest = buildArchiveManifest({
      contractId: CONTRACT_ID,
      saleId: SALE_ID,
      pdfSha256: PDF_SHA256,
      templateVersions: { legal_pack: '1.0.4', files: FILES },
      createdAt: '2026-12-01T23:06:38.032568+00:00',
    })

    expect(Object.keys(manifest).sort()).toEqual([...ARCHIVE_MANIFEST_KEYS])
    expect(manifest).toEqual({
      contract_id: CONTRACT_ID,
      sale_id: SALE_ID,
      pdf_sha256: PDF_SHA256,
      object_key: `legal/${CONTRACT_ID}/${PDF_SHA256}.pdf`,
      template_versions: { legal_pack: '1.0.4', files: FILES },
      created_at: '2026-12-01T23:06:38.032568+00:00',
    })
  })

  it('refuses missing template versions rather than inventing provenance', () => {
    expect(() =>
      buildArchiveManifest({
        contractId: CONTRACT_ID,
        saleId: SALE_ID,
        pdfSha256: PDF_SHA256,
        templateVersions: { legal_pack: '1.0.4', files: {} },
        createdAt: '2026-12-01T23:06:38.032568+00:00',
      }),
    ).toThrow(/template versions/i)
  })
})

describe('pinned template checksums', () => {
  it('parses the exact hashes from SHA256SUMS', () => {
    const text = [
      `${FILES['PDS.template.md']}  PDS.template.md`,
      `${FILES['SA.template.md']}  SA.template.md`,
      '',
    ].join('\n')
    expect(parseTemplateChecksums(text)).toEqual(FILES)
  })

  it('refuses a malformed line or duplicate path', () => {
    expect(() => parseTemplateChecksums('not-a-checksum PDS.template.md\n')).toThrow(/checksum/i)
    expect(() =>
      parseTemplateChecksums(
        `${FILES['PDS.template.md']}  PDS.template.md\n${FILES['PDS.template.md']}  PDS.template.md\n`,
      ),
    ).toThrow(/duplicate/i)
  })
})

describe('create-only archive objects', () => {
  it('creates a missing object and verifies the stored bytes', async () => {
    const store = memoryStore()
    const bytes = new TextEncoder().encode('accepted pack')
    await expect(
      storeExactObject({ store, key: 'pack.pdf', body: bytes, contentType: 'application/pdf' }),
    ).resolves.toEqual({ created: true, bytes: bytes.length })
    expect(store.puts).toEqual(['pack.pdf'])
    expect(await store.get('pack.pdf')).toEqual(bytes)
  })

  it('leaves an identical existing object alone', async () => {
    const bytes = new TextEncoder().encode('accepted pack')
    const store = memoryStore({ 'pack.pdf': bytes })
    await expect(
      storeExactObject({ store, key: 'pack.pdf', body: bytes, contentType: 'application/pdf' }),
    ).resolves.toEqual({ created: false, bytes: bytes.length })
    expect(store.puts).toEqual([])
  })

  it('refuses to overwrite different bytes', async () => {
    const store = memoryStore({ 'pack.pdf': new TextEncoder().encode('other pack') })
    await expect(
      storeExactObject({
        store,
        key: 'pack.pdf',
        body: new TextEncoder().encode('accepted pack'),
        contentType: 'application/pdf',
      }),
    ).rejects.toThrow(/different bytes/i)
    expect(store.puts).toEqual([])
  })

  it('rechecks after a concurrent create and refuses a mismatch', async () => {
    const accepted = new TextEncoder().encode('accepted pack')
    const competitor = new TextEncoder().encode('other pack')
    const puts: string[] = []
    const store: ArchiveObjectStore = {
      async get() {
        return puts.length === 0 ? null : competitor
      },
      async putOnce(key) {
        puts.push(key)
        return 'exists'
      },
    }

    await expect(
      storeExactObject({ store, key: 'pack.pdf', body: accepted, contentType: 'application/pdf' }),
    ).rejects.toThrow(/different bytes/i)
  })
})

describe('archive configuration', () => {
  it('names every missing variable and never supplies a default', () => {
    expect(() => archiveConfigFromEnv({})).toThrow(
      /ARCHIVE_R2_ACCOUNT_ID, ARCHIVE_R2_ACCESS_KEY_ID, ARCHIVE_R2_SECRET_ACCESS_KEY, ARCHIVE_R2_BUCKET_NAME/,
    )
  })

  it('resolves the private bucket configuration from explicit names', () => {
    expect(
      archiveConfigFromEnv({
        ARCHIVE_R2_ACCOUNT_ID: 'account',
        ARCHIVE_R2_ACCESS_KEY_ID: 'access',
        ARCHIVE_R2_SECRET_ACCESS_KEY: 'secret',
        ARCHIVE_R2_BUCKET_NAME: 'legal-archive',
      }),
    ).toEqual({
      accountId: 'account',
      accessKeyId: 'access',
      secretAccessKey: 'secret',
      bucketName: 'legal-archive',
    })
  })
})

describe('source database guard', () => {
  it('accepts only an https Supabase project URL and returns its ref', () => {
    expect(projectRefFromSupabaseUrl('https://bnxytinikttypaxixemw.supabase.co')).toBe(
      'bnxytinikttypaxixemw',
    )
    expect(assertAcceptedArchiveSourceUrl('https://bnxytinikttypaxixemw.supabase.co')).toBe(
      'bnxytinikttypaxixemw',
    )
    expect(assertAcceptedArchiveSourceUrl('https://sjzhbssggonojtodcuzb.supabase.co')).toBe(
      'sjzhbssggonojtodcuzb',
    )
    expect(() =>
      assertAcceptedArchiveSourceUrl('https://ejdenhlpvtldiljxawtd.supabase.co'),
    ).toThrow(/not an accepted project/i)
    expect(() => projectRefFromSupabaseUrl('http://bnxytinikttypaxixemw.supabase.co')).toThrow(
      /supabase project url/i,
    )
    expect(() => projectRefFromSupabaseUrl('https://127.0.0.1:54421')).toThrow(
      /supabase project url/i,
    )
    expect(() => projectRefFromSupabaseUrl('https://example.test')).toThrow(/supabase project url/i)
  })
})

describe('pack version template resolution', () => {
  it('returns pinned historical checksums for 1.0.4 and live SHA256SUMS for 1.0.5', () => {
    const text = [
      `${FILES['PDS.template.md']}  PDS.template.md`,
      `${FILES['SA.template.md']}  SA.template.md`,
      '',
    ].join('\n')
    expect(templateFilesForPack('1.0.4', text)).toEqual(PINNED_HISTORICAL_PACK_FILES['1.0.4'])
    expect(templateFilesForPack('1.0.5', text)).toEqual(FILES)
    expect(() => templateFilesForPack('1.0.3', text)).toThrow(/unexpected legal pack version/i)
  })
})
