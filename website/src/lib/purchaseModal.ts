export function withPurchaseModal(search: string, open: boolean): string {
  const params = new URLSearchParams(search)
  if (open) params.set('buy', '1')
  else params.delete('buy')
  const next = params.toString()
  return next === '' ? '' : `?${next}`
}
