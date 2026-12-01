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

export async function verifyInternalBearer(
  authorization: string | null,
  expectedToken: string,
): Promise<boolean> {
  if (expectedToken === '') return false
  if (authorization === null || !authorization.startsWith('Bearer ')) return false

  const suppliedToken = authorization.slice('Bearer '.length).trim()
  if (suppliedToken === '') return false

  const [suppliedHash, expectedHash] = await Promise.all([
    sha256(suppliedToken),
    sha256(expectedToken),
  ])
  return equalBytes(suppliedHash, expectedHash)
}
