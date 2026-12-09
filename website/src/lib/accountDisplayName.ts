import type { AccountProfile } from './mystable'

/**
 * The header never uses an email address as a display name. Prefer the explicit
 * account first name, then the first token of the composed full name.
 */
export function resolveAccountFirstName(
  account: Pick<AccountProfile, 'firstName' | 'fullName'> | null,
): string | null {
  const firstName = account?.firstName.trim()
  if (firstName) return firstName

  const fullName = account?.fullName.trim()
  if (!fullName) return null

  return fullName.split(/\s+/)[0] || null
}

/** Keeps MyStable grammatical when signup produced no display name. */
export function resolveAccountWelcomeLabel(
  account: Pick<AccountProfile, 'firstName' | 'fullName'> | null,
): string {
  const firstName = resolveAccountFirstName(account)
  return firstName ? `Welcome, ${firstName}` : 'Welcome'
}
