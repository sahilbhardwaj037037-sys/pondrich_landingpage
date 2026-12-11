import { s3Storage } from '@payloadcms/storage-s3'
import { isAdmin } from './access'

export const cloudStorageEnabled = Boolean(process.env.S3_ENDPOINT)

export function cloudStorage() {
  const { S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env
  const enabled = cloudStorageEnabled
  if ((enabled || process.env.NETLIFY === 'true') &&
    !(S3_ENDPOINT && S3_REGION && S3_BUCKET && S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY)) {
    throw new Error('Configure all five S3 settings. Netlify requires durable media storage.')
  }

  const download = { expiresIn: 900 }
  return s3Storage({
    enabled,
    alwaysInsertFields: true,
    bucket: S3_BUCKET || 'pondrich-media',
    collections: {
      media: { prefix: 'media', signedDownloads: download },
      'film-files': { prefix: 'films', signedDownloads: download },
    },
    clientUploads: { access: ({ req }) => isAdmin(req.user) },
    config: {
      endpoint: S3_ENDPOINT,
      region: S3_REGION || 'us-east-1',
      credentials: S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY
        ? { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY }
        : undefined,
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    },
  })
}
