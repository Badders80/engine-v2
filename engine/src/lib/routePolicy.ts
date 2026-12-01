export type RouteAccess = 'public' | 'signature' | 'route-guarded' | 'service' | 'operator'

const PUBLIC_PATHS = new Set(['/api/health'])
const SIGNATURE_PATHS = new Set(['/api/stripe/webhook'])
const ROUTE_GUARDED_PATHS = new Set(['/api/purchase/expire'])
const SERVICE_PATHS = new Set([
  '/api/purchase/quote',
  '/api/purchase/documents',
  '/api/purchase/identity',
  '/api/purchase/checkout',
])

export function routeAccess(pathname: string): RouteAccess {
  if (PUBLIC_PATHS.has(pathname)) return 'public'
  if (SIGNATURE_PATHS.has(pathname)) return 'signature'
  if (ROUTE_GUARDED_PATHS.has(pathname)) return 'route-guarded'
  if (SERVICE_PATHS.has(pathname)) return 'service'
  return 'operator'
}
