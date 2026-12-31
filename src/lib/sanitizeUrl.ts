export function sanitizeExternalUrl(raw: unknown, fallback = 'https://maps.google.com'): string {
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    // invalid URL
  }
  return fallback
}

export function sanitizeImageUrl(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  if (!trimmed) return fallback
  // Allow safe root-relative paths (e.g. /images/..., /api/media/...) without protocol-relative //
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    // invalid URL
  }
  return fallback
}

export function validateSafeExternalUrl(val: unknown): true | string {
  if (!val || typeof val !== 'string' || !val.trim()) return true
  const trimmed = val.trim()
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return true
  } catch {
    // invalid
  }
  return 'URL harus diawali https:// atau http:// yang valid.'
}

export function validateSafeImageUrl(val: unknown): true | string {
  if (!val || typeof val !== 'string' || !val.trim()) return true
  const trimmed = val.trim()
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return true
  } catch {
    // invalid
  }
  return 'URL gambar harus berupa path relatif (/images/...) atau https:// yang valid.'
}

export function validateWhatsAppPhone(val: unknown): true | string {
  if (typeof val !== 'string') return 'Nomor WhatsApp wajib diisi.'
  const digits = val.replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 15) {
    return 'Masukkan nomor WhatsApp valid 10–15 digit (contoh: 6281234567890).'
  }
  return true
}
