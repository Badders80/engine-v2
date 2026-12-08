export function normalizePersonName(value: string | null | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
}

export function signatureMatchesAccount(
  typedSignature: string | null | undefined,
  accountName: string | null | undefined,
): boolean {
  const typed = normalizePersonName(typedSignature)
  const account = normalizePersonName(accountName)
  return typed !== '' && account !== '' && typed === account
}

export function purchaseNameBlockReason(input: {
  kycStatus?: string | null
  kycVerifiedName: string | null | undefined
  typedSignature?: string | null
}): string | null {
  if (input.kycStatus !== undefined && input.kycStatus !== 'verified') {
    return 'complete identity verification before continuing'
  }
  const legalName = (input.kycVerifiedName ?? '').trim()
  if (legalName === '') {
    return 'identity verification did not return a legal name; contact support before continuing'
  }
  if (input.typedSignature !== undefined && !signatureMatchesAccount(input.typedSignature, legalName)) {
    return 'your typed signature no longer matches the verified legal name; review and sign again'
  }
  return null
}
