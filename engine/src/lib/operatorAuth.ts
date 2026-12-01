const encoder = new TextEncoder()

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)))
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index]
  }
  return difference === 0
}

export async function verifyOperatorAuthorization(
  authorization: string | null,
  expectedUser: string,
  expectedPassword: string,
): Promise<boolean> {
  if (expectedUser === '' || expectedPassword === '') return false
  if (authorization === null || !authorization.startsWith('Basic ')) return false

  let decoded = ''
  try {
    decoded = atob(authorization.slice('Basic '.length).trim())
  } catch {
    return false
  }

  const separator = decoded.indexOf(':')
  if (separator < 0) return false

  const suppliedUser = decoded.slice(0, separator)
  const suppliedPassword = decoded.slice(separator + 1)
  const [suppliedUserHash, suppliedPasswordHash, expectedUserHash, expectedPasswordHash] =
    await Promise.all([
      sha256(suppliedUser),
      sha256(suppliedPassword),
      sha256(expectedUser),
      sha256(expectedPassword),
    ])

  return (
    equalBytes(suppliedUserHash, expectedUserHash) &&
    equalBytes(suppliedPasswordHash, expectedPasswordHash)
  )
}
