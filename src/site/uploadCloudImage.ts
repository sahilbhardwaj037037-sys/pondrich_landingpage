import { imageSizeLimit, imageTypes } from '@/cms/engine/values'
import type { Media } from '@/payload-types'

async function json(response: Response, fallback: string) {
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) throw new Error(result?.errors?.[0]?.message || fallback)
  return result
}

export async function uploadCloudImage(form: FormData): Promise<{ image?: Media; error?: string }> {
  const file = form.get('file')
  const alt = form.get('alt')
  if (!(file instanceof File) || !file.size || file.size > imageSizeLimit || !imageTypes.includes(file.type)) {
    return { error: 'Choose a JPEG, PNG, WebP, or AVIF image up to 5 MB.' }
  }
  if (typeof alt !== 'string' || !alt.trim() || alt.trim().length > 140) {
    return { error: 'Enter alternative text of up to 140 characters.' }
  }
  try {
    // Supabase Storage rejects some Unicode filename characters, including narrow no-break spaces.
    const filename = file.name.normalize('NFKD').replace(/\p{Mark}/gu, '').replace(/[^A-Za-z0-9._-]+/g, '-')
    const signed = await json(await fetch('/api/storage-s3-generate-signed-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collectionSlug: 'media', filename, filesize: file.size, mimeType: file.type }),
    }), 'Image upload could not be authorized.')
    const uploaded = await fetch(signed.url, { method: 'PUT', body: file, headers: {
      'Content-Type': file.type,
      'If-None-Match': '*',
    } })
    if (!uploaded.ok) throw new Error(`Storage rejected the image upload (HTTP ${uploaded.status}).`)
    const reference = new FormData()
    reference.set('_payload', JSON.stringify({ alt: alt.trim() }))
    reference.set('file', JSON.stringify({
      clientUploadContext: signed.clientUploadContext, filename: signed.filename,
      mimeType: file.type, size: file.size,
    }))
    const saved = await json(await fetch('/api/media', {
      method: 'POST', body: reference,
    }), 'The uploaded image could not be added to Media.')
    return { image: saved.doc }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'The image upload failed.' }
  }
}
