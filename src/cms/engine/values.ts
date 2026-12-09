export const colorPattern = /^#[\da-f]{6}$/i
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
export const imageSizeLimit = 5 * 1024 * 1024

export function safeHref(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value || value !== value.trim() || /[\\\u0000-\u001f\u007f]/u.test(value)) return
  if (value.startsWith('#') || (value.startsWith('/') && !value.startsWith('//'))) return value
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {
    return
  }
}
