import type { ValidationResult } from './auth'

export function normalizePersonName(value: string | null | undefined): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
}

export function composeConfirmedName(
  firstName: string,
  lastName: string,
): ValidationResult<string> {
  const first = firstName.trim()
  const last = lastName.trim()
  if (first === '') return { ok: false, reason: 'Enter your first name.' }
  if (last === '') return { ok: false, reason: 'Enter your last name.' }
  const forbidden = /[\u0000-\u001f\u007f]|[<>]/
  if (forbidden.test(first) || forbidden.test(last)) {
    return { ok: false, reason: 'Your name cannot contain control or markup characters.' }
  }
  return { ok: true, value: `${first} ${last}` }
}

export function kycNameMismatch(
  accountName: string | null | undefined,
  verifiedName: string | null | undefined,
): boolean {
  if (verifiedName === null || verifiedName === undefined || verifiedName.trim() === '') return false
  return normalizePersonName(accountName) !== normalizePersonName(verifiedName)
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
  fullName: string | null | undefined
  legalNameConfirmedAt: string | null | undefined
  kycVerifiedName: string | null | undefined
  typedSignature?: string | null
}): string | null {
  if ((input.fullName ?? '').trim() === '') {
    return 'confirm your first and last name before continuing'
  }
  if (input.legalNameConfirmedAt === null || input.legalNameConfirmedAt === undefined) {
    return 'confirm your full legal name before continuing'
  }
  if (kycNameMismatch(input.fullName, input.kycVerifiedName)) {
    return 'identity verification name differs from the confirmed account name; update the name to match and sign again'
  }
  if (
    input.typedSignature !== undefined &&
    !signatureMatchesAccount(input.typedSignature, input.fullName)
  ) {
    return 'your typed signature no longer matches the confirmed account name; review and sign again'
  }
  return null
}
