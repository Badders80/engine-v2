import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function GET(): NextResponse {
  return NextResponse.json(
    {
      ok: true,
      service: 'engine',
      environment: process.env.NODE_ENV ?? 'unknown',
    },
    { status: 200 },
  )
}
