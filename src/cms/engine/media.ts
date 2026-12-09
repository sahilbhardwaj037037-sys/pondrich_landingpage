import { resolve } from 'node:path'
import { APIError, type CollectionConfig, type PayloadRequest } from 'payload'
import { adminOnly, isAdmin } from './access'
import { plainText } from './fields'
import { imageSizeLimit, imageTypes } from './values'

export function uploadAccess(getPublicFiles: (req: PayloadRequest) => Promise<number[]>): NonNullable<CollectionConfig['access']> {
  return {
    create: adminOnly,
    // Preserve the files used by a publication and its version history.
    update: () => false,
    delete: () => false,
    read: async ({ req }) => {
      if (isAdmin(req.user)) return true
      const ids = await getPublicFiles(req)
      return ids.length ? { id: { in: ids } } : false
    },
  }
}

export const uploadDirectory = () => process.env.MEDIA_DIR || resolve('uploads')

export function preventUploadCaching({ headers }: { headers: Headers }) {
  headers.set('Cache-Control', 'private, no-store')
  return headers
}

export function createMedia(getPublicMedia: (req: PayloadRequest) => Promise<number[]>): CollectionConfig {
  return {
    slug: 'media',
    admin: { useAsTitle: 'alt' },
    access: uploadAccess(getPublicMedia),
    hooks: {
      beforeOperation: [({ operation, req }) => {
        if (operation === 'create' && req.file && req.file.size > imageSizeLimit) {
          throw new APIError('Choose an image up to 5 MB.', 413)
        }
      }],
    },
    fields: [plainText('alt', 140)],
    upload: {
      modifyResponseHeaders: preventUploadCaching,
      staticDir: uploadDirectory(),
      mimeTypes: imageTypes,
      resizeOptions: { width: 1920, height: 1400, fit: 'inside', withoutEnlargement: true },
      imageSizes: [
        { name: 'small', width: 480, withoutEnlargement: true },
        { name: 'medium', width: 960, withoutEnlargement: true },
      ],
    },
  }
}
