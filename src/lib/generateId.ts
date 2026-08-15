/**
 * Generate a UUID v4 string compatible with all browsers.
 * Falls back to a manual implementation when crypto.randomUUID is unavailable
 * (e.g. Mobile Safari, older iOS WebViews).
 */
export function generateId(): string {
  // Preferred: native crypto.randomUUID (Chrome 92+, Safari 15.4+, Firefox 95+)
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  // Fallback: crypto.getRandomValues + manual UUID v4 formatting
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    return uuidv4FromRandomValues()
  }

  // Last resort: Math.random (less secure, but works everywhere)
  return uuidv4FromMathRandom()
}

function uuidv4FromRandomValues(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  // Set version 4
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  // Set variant 1
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  return hex(bytes)
}

function uuidv4FromMathRandom(): string {
  const bytes = new Uint8Array(16)
  for (let i = 0; i < 16; i++) {
    bytes[i] = Math.floor(Math.random() * 256)
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  return hex(bytes)
}

function hex(bytes: Uint8Array): string {
  const parts: string[] = []
  for (let i = 0; i < 16; i++) {
    const h = bytes[i].toString(16).padStart(2, '0')
    parts.push(h)
    if (i === 3 || i === 5 || i === 7 || i === 9) parts.push('-')
  }
  return parts.join('')
}
