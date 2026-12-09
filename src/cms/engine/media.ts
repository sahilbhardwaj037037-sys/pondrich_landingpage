import { resolve } from 'node:path'
import type { CollectionConfig, PayloadRequest } from 'payload'
import { adminOnly, isAdmin } from './access'
import { plainText } from './fields'
import { imageTypes } from './values'

export function createMedia(getPublicMedia: (req: PayloadRequest) => Promise<number[]>): CollectionConfig {
  return {
    slug: 'media',
    admin: { useAsTitle: 'alt' },
    access: {
      create: adminOnly,
      // Preserve the files used by a publication and its version history.
      update: () => false,
      delete: () => false,
      read: async ({ req }) => {
        if (isAdmin(req.user)) return true
        const ids = await getPublicMedia(req)
        return ids.length ? { id: { in: ids } } : false
      },
    },
    fields: [plainText('alt', 140)],
    upload: {
      modifyResponseHeaders: ({ headers }) => {
        headers.set('Cache-Control', 'private, no-store')
        return headers
      },
      staticDir: process.env.MEDIA_DIR || resolve('uploads'),
      mimeTypes: imageTypes,
      resizeOptions: { width: 1920, height: 1400, fit: 'inside', withoutEnlargement: true },
      imageSizes: [
        { name: 'small', width: 480, withoutEnlargement: true },
        { name: 'medium', width: 960, withoutEnlargement: true },
      ],
    },
  }
}
