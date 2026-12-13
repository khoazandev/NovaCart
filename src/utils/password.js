function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

export function generateSalt(byteLength = 16) {
  const bytes = new Uint8Array(byteLength)
  globalThis.crypto.getRandomValues(bytes)
  return toHex(bytes)
}

export async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto API is unavailable in this browser context.')
  }

  const encoded = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded)
  return toHex(digest)
}

export async function createPasswordRecord(password) {
  const passwordSalt = generateSalt()
  const passwordHash = await hashPassword(password, passwordSalt)
  return { passwordSalt, passwordHash }
}

export async function verifyPassword(password, passwordSalt, expectedHash) {
  if (
    typeof password !== 'string' ||
    typeof passwordSalt !== 'string' ||
    typeof expectedHash !== 'string' ||
    !passwordSalt ||
    !expectedHash
  ) {
    return false
  }

  const actualHash = await hashPassword(password, passwordSalt)
  return actualHash === expectedHash
}
