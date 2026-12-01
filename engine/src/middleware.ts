import { NextResponse, type NextRequest } from 'next/server'

import { verifyOperatorAuthorization } from '@/lib/operatorAuth'
import { routeAccess } from '@/lib/routePolicy'
import { verifyInternalBearer } from '@/lib/serviceAuth'

function response(message: string, status: number, challenge?: string): NextResponse {
  return new NextResponse(message, {
    status,
    headers: challenge === undefined ? undefined : { 'WWW-Authenticate': challenge },
  })
}

export async function middleware(request: NextRequest): Promise<NextResponse> {
  const access = routeAccess(request.nextUrl.pathname)
  if (access === 'public' || access === 'signature' || access === 'route-guarded') {
    return NextResponse.next()
  }

  if (access === 'service') {
    const expectedToken = process.env.ENGINE_INTERNAL_TOKEN ?? ''
    if (expectedToken === '') {
      return response('Engine service authentication is not configured.', 503)
    }
    const authorised = await verifyInternalBearer(
      request.headers.get('authorization'),
      expectedToken,
    )
    if (!authorised) {
      return response('Engine service authentication required.', 401, 'Bearer')
    }
    return NextResponse.next()
  }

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
  if (!authorised) {
    return response(
      'Operator authentication required.',
      401,
      'Basic realm="Engine operator", charset="UTF-8"',
    )
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
