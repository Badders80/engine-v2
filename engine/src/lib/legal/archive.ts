/**
 * Private, create-only storage for executed legal packs.
 *
 * The sale row remains the operational record. This module gives the exact PDF
 * bytes a second, external home and writes the six-field archive manifest from
 * MODEL.md. Legal documents never use the public image bucket.
 */

import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

import { CONTRACT_ID_PATTERN, type ArchiveManifest } from './package'
import { LEGAL_PACK_VERSION } from './tokens'

export const ACCEPTED_ARCHIVE_SOURCE_REFS = [
  'bnxytinikttypaxixemw',
  'sjzhbssggonojtodcuzb',
] as const

export const PINNED_HISTORICAL_PACK_FILES: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  '1.0.4': {
    'engine/src/templates/PDS.template.md':
      'a2c048c095870ce4fbdbbdc76b1851a57556b0485c6085aafbea83836cfd54ba',
    'engine/src/templates/SA.template.md':
      'c1a0b4512a407d744c3cdfffcbd033f8dc10ad58df5561f598edaa7aeacbc8e3',
    'engine/src/templates/blocks/pds-close-style.fourteen-day.md':
      '656774194868143562c457ad5c81096b38b8ad6b592339af00f38e40e072f1ed',
    'engine/src/templates/blocks/pds-close-style.three-x-remaining.md':
      '3742a66a9530772e4f43b9707c38c4d260b81e71a7ddf32d7cd1860ba0a1a111',
    'engine/src/templates/blocks/pds-costs-summary.float.md':
      'ac693a7b56e81b1a60deb8b0eec7881f1d1844b5fa9290182a71a1d38e92d05d',
    'engine/src/templates/blocks/pds-costs-summary.upfront.md':
      '7f9c562741f6b71295df375cff14772d9ffa385da1affa3a1cb131557f3e7997',
    'engine/src/templates/blocks/sa-break-clause.fourteen-day.md':
      '30ec55715ed533069dc32ef683035a24bdea5c0848fced579d9244d38dd91c47',
    'engine/src/templates/blocks/sa-break-clause.three-x-remaining.md':
      '4ac46573d0175b634d4e37a29ad0ae1ac08bde589ae68e94c9ab658ffa1480aa',
  },
}

export const ARCHIVE_ENV_NAMES = [
  'ARCHIVE_R2_ACCOUNT_ID',
  'ARCHIVE_R2_ACCESS_KEY_ID',
  'ARCHIVE_R2_SECRET_ACCESS_KEY',
  'ARCHIVE_R2_BUCKET_NAME',
] as const

export const ARCHIVE_MANIFEST_KEYS = [
  'contract_id',
  'created_at',
  'object_key',
  'pdf_sha256',
  'sale_id',
  'template_versions',
] as const

const SHA256_PATTERN = /^[a-f0-9]{64}$/
const CHECKSUM_LINE_PATTERN = /^([a-f0-9]{64})  (.+)$/

export type ArchiveEnv = Record<string, string | undefined>

export type ArchiveConfig = {
  accountId: string
  accessKeyId: string
  secretAccessKey: string
  bucketName: string
}

export type ArchiveKeys = {
  pack: string
  manifest: string
}

/** Reject local, HTTP and non-Supabase URLs before a recovery read. */
export function projectRefFromSupabaseUrl(value: string): string {
  let parsed: URL
  try {
    parsed = new URL(value)
  } catch {
    throw new Error(`recovery source is not an https Supabase project URL: ${value}`)
  }
  const match = /^([a-z0-9]+)\.supabase\.co$/.exec(parsed.hostname)
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port || match === null) {
    throw new Error(`recovery source is not an https Supabase project URL: ${value}`)
  }
  return match[1]
}

export function assertAcceptedArchiveSourceUrl(value: string): string {
  const sourceRef = projectRefFromSupabaseUrl(value)
  if (!(ACCEPTED_ARCHIVE_SOURCE_REFS as readonly string[]).includes(sourceRef)) {
    throw new Error(
      `recovery source ref ${sourceRef} is not an accepted project (${ACCEPTED_ARCHIVE_SOURCE_REFS.join(', ')})`,
    )
  }
  return sourceRef
}

export function templateFilesForPack(
  legalPack: string,
  currentChecksumText: string,
): Record<string, string> {
  if (legalPack === LEGAL_PACK_VERSION) {
    return parseTemplateChecksums(currentChecksumText)
  }
  const pinned = PINNED_HISTORICAL_PACK_FILES[legalPack]
  if (pinned) {
    return { ...pinned }
  }
  const accepted = [...Object.keys(PINNED_HISTORICAL_PACK_FILES), LEGAL_PACK_VERSION]
  throw new Error(
    `unexpected legal pack version ${legalPack}; expected ${accepted.join(' or ')}`,
  )
}

export type ArchiveObjectStore = {
  get(key: string): Promise<Uint8Array | null>
  putOnce(key: string, body: Uint8Array, contentType: string): Promise<'created' | 'exists'>
}

export type StoreExactObjectResult = {
  created: boolean
  bytes: number
}

export function archiveConfigFromEnv(env: ArchiveEnv): ArchiveConfig {
  const missing = ARCHIVE_ENV_NAMES.filter((name) => !env[name]?.trim())
  if (missing.length > 0) {
    throw new Error(`private legal archive is not configured; missing or empty: ${missing.join(', ')}`)
  }

  return {
    accountId: (env.ARCHIVE_R2_ACCOUNT_ID ?? '').trim(),
    accessKeyId: (env.ARCHIVE_R2_ACCESS_KEY_ID ?? '').trim(),
    secretAccessKey: (env.ARCHIVE_R2_SECRET_ACCESS_KEY ?? '').trim(),
    bucketName: (env.ARCHIVE_R2_BUCKET_NAME ?? '').trim(),
  }
}

function assertContractId(contractId: string): void {
  if (!CONTRACT_ID_PATTERN.test(contractId)) {
    throw new Error(`invalid contract id for archive: ${contractId}`)
  }
}

function assertSha256(value: string): void {
  if (!SHA256_PATTERN.test(value)) {
    throw new Error(`invalid lowercase SHA-256 for archive: ${value}`)
  }
}

export function archiveKeysFor(contractId: string, pdfSha256: string): ArchiveKeys {
  assertContractId(contractId)
  assertSha256(pdfSha256)
  return {
    pack: `legal/${contractId}/${pdfSha256}.pdf`,
    manifest: `legal/${contractId}/manifest.json`,
  }
}

export function parseTemplateChecksums(text: string): Record<string, string> {
  const files: Record<string, string> = {}
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line === '') continue
    const match = CHECKSUM_LINE_PATTERN.exec(line)
    if (!match) {
      throw new Error(`invalid template checksum line: ${line}`)
    }
    const [, hash, path] = match
    if (files[path] !== undefined) {
      throw new Error(`duplicate template checksum path: ${path}`)
    }
    files[path] = hash
  }
  if (Object.keys(files).length === 0) {
    throw new Error('template checksum file has no entries')
  }
  return files
}

export function buildArchiveManifest(input: {
  contractId: string
  saleId: string
  pdfSha256: string
  templateVersions: { legal_pack: string; files: Record<string, string> }
  createdAt: string
}): ArchiveManifest {
  const keys = archiveKeysFor(input.contractId, input.pdfSha256)
  if (input.saleId.trim() === '') throw new Error('archive manifest requires a sale id')
  if (input.createdAt.trim() === '') throw new Error('archive manifest requires a creation time')
  if (input.templateVersions.legal_pack.trim() === '') {
    throw new Error('archive manifest requires template versions')
  }
  const files = Object.fromEntries(
    Object.entries(input.templateVersions.files).sort(([left], [right]) => left.localeCompare(right)),
  )
  if (Object.keys(files).length === 0) {
    throw new Error('archive manifest requires template versions with at least one file hash')
  }
  for (const [path, hash] of Object.entries(files)) {
    if (path.trim() === '') throw new Error('archive manifest has an empty template path')
    assertSha256(hash)
  }

  const manifest = {
    contract_id: input.contractId,
    sale_id: input.saleId,
    pdf_sha256: input.pdfSha256,
    object_key: keys.pack,
    template_versions: {
      legal_pack: input.templateVersions.legal_pack,
      files,
    },
    created_at: input.createdAt,
  }
  const actualKeys = Object.keys(manifest).sort()
  if (actualKeys.join('\n') !== ARCHIVE_MANIFEST_KEYS.join('\n')) {
    throw new Error('archive manifest field set drifted')
  }
  return manifest
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false
  }
  return true
}

export async function storeExactObject(input: {
  store: ArchiveObjectStore
  key: string
  body: Uint8Array
  contentType: string
}): Promise<StoreExactObjectResult> {
  if (input.body.length === 0) throw new Error(`refusing to archive empty object: ${input.key}`)

  const existing = await input.store.get(input.key)
  if (existing !== null) {
    if (!equalBytes(existing, input.body)) {
      throw new Error(`archive object already exists with different bytes: ${input.key}`)
    }
    return { created: false, bytes: existing.length }
  }

  const outcome = await input.store.putOnce(input.key, input.body, input.contentType)
  const readback = await input.store.get(input.key)
  if (readback === null) throw new Error(`archive write did not produce a readable object: ${input.key}`)
  if (!equalBytes(readback, input.body)) {
    throw new Error(`archive read-back has different bytes: ${input.key}`)
  }
  return { created: outcome === 'created', bytes: readback.length }
}

function archiveEndpoint(accountId: string): string {
  return `https://${accountId}.r2.cloudflarestorage.com`
}

function isNotFound(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  const record = error as { name?: unknown; $metadata?: { httpStatusCode?: unknown } }
  return record.name === 'NoSuchKey' || record.$metadata?.httpStatusCode === 404
}

function isPreconditionFailed(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false
  const record = error as { name?: unknown; $metadata?: { httpStatusCode?: unknown } }
  return record.name === 'PreconditionFailed' || record.$metadata?.httpStatusCode === 412
}

export function createR2ArchiveStore(config: ArchiveConfig): ArchiveObjectStore {
  const client = new S3Client({
    region: 'auto',
    endpoint: archiveEndpoint(config.accountId),
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  })

  return {
    async get(key) {
      try {
        const response = await client.send(
          new GetObjectCommand({ Bucket: config.bucketName, Key: key }),
        )
        if (!response.Body) throw new Error(`archive object has no body: ${key}`)
        return response.Body.transformToByteArray()
      } catch (error) {
        if (isNotFound(error)) return null
        throw error
      }
    },

    async putOnce(key, body, contentType) {
      try {
        await client.send(
          new PutObjectCommand({
            Bucket: config.bucketName,
            Key: key,
            Body: body,
            ContentLength: body.length,
            ContentType: contentType,
            IfNoneMatch: '*',
          }),
        )
        return 'created'
      } catch (error) {
        if (isPreconditionFailed(error)) return 'exists'
        throw error
      }
    },
  }
}
