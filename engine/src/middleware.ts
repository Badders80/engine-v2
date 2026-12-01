import { NextResponse, type NextRequest } from 'next/server'

import { verifyOperatorAuthorization } from '@/lib/operatorAuth'

const PUBLIC_PATHS = new Set(['/api/health', '/api/stripe/webhook'])

function response(message: string, status: number): NextResponse {
  return new NextResponse(message, {
    status,
    headers: status === 401
      ? { 'WWW-Authenticate': 'Basic realm="Engine operator", charset="UTF-8"' }
      : undefined,
  })
}

export async function middleware(request: NextRequest): Promise<NextResponse> {
  if (PUBLIC_PATHS.has(request.nextUrl.pathname)) return NextResponse.next()

  const expectedUser = (process.env.ENGINE_OPERATOR_USER ?? '').trim()
  const expectedPassword = process.env.ENGINE_OPERATOR_PASSWORD ?? ''
  if (expectedUser === '' || expectedPassword === '') {
    return response('Operator authentication is not configured.', 503)
  }

  const authorised = await verifyOperatorAuthorization(
    request.headers.get('authorization'),
    expectedUser,
    expectedPassword,
  )
  if (!authorised) return response('Operator authentication required.', 401)

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
