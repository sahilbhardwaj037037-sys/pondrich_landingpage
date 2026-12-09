import { join } from 'node:path'
import type { CollectionConfig, PayloadRequest } from 'payload'
import { plainText } from './fields'
import { uploadAccess, uploadDirectory, preventUploadCaching } from './media'

export const filmSizeLimit = 50 * 1024 * 1024

export function createFilmFiles(getPublicFilms: (req: PayloadRequest) => Promise<number[]>): CollectionConfig {
  return {
    slug: 'film-files',
    labels: { singular: 'Uploaded film', plural: 'Uploaded films' },
    admin: { useAsTitle: 'title' },
    access: uploadAccess(getPublicFilms),
    fields: [plainText('title', 100)],
    upload: {
      staticDir: join(uploadDirectory(), 'films'),
      mimeTypes: ['video/mp4', 'video/webm'],
      pasteURL: false,
      filesRequiredOnCreate: true,
      modifyResponseHeaders: preventUploadCaching,
    },
  }
}
