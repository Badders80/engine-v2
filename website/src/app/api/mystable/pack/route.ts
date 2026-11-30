import { createHash } from 'node:crypto'

import { NextResponse } from 'next/server'

import { readSalePackForUser } from '@/lib/mystable'
import { createSupabaseServerClient } from '@/utils/supabase/server'

/**
 * Slice D — the only route that serves the executed Investor Pack.
 *
 * The signed-in Supabase session is the identity source; the sale is read under
 * sales_read_own and the row's user_id is checked again. A non-owner sees 404,
 * never another buyer's existence. Service role is never used here.
 */

function decodePostgrestBytea(value: unknown): Buffer | null {
  if (typeof value !== 'string') return null
  if (!value.startsWith('\\x')) return null
  const hex = value.slice(2)
  if (hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null
  return Buffer.from(hex, 'hex')
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const sessionId = url.searchParams.get('session_id')?.trim() ?? ''
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    return NextResponse.json({ ok: false, reason: 'a valid checkout session is required' }, { status: 400 })
  }

  try {
    const supabase = await createSupabaseServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ ok: false, reason: 'sign in to download your pack' }, { status: 401 })
    }

    const data = await readSalePackForUser({ client: supabase, sessionId })
    if (!data || data.userId !== user.id) {
      return NextResponse.json({ ok: false, reason: 'not found' }, { status: 404 })
    }

    const bytes = decodePostgrestBytea(data.executedPackPdf)
    if (!bytes || bytes.length === 0) {
      console.error('mystable pack bytes are not a PostgREST bytea value')
      return NextResponse.json({ ok: false, reason: 'the pack bytes could not be decoded' }, { status: 500 })
    }

    const hash = createHash('sha256').update(bytes).digest('hex')
    if (hash !== data.executedPackPdfHash) {
      console.error('mystable pack hash mismatch', { contractId: data.contractId, hash })
      return NextResponse.json({ ok: false, reason: 'the pack failed its integrity check' }, { status: 500 })
    }

    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${String(data.contractId).replace(/[^A-Za-z0-9-]/g, '')}-investor-pack.pdf"`,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-PDF-SHA256': hash,
      },
    })
  } catch (error) {
    console.error('mystable pack route failed', error)
    return NextResponse.json({ ok: false, reason: 'the pack could not be downloaded' }, { status: 500 })
  }
}
