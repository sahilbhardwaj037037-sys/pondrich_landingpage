import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { buildConfig, type PayloadRequest } from 'payload'
import sharp from 'sharp'
import { cloudStorage } from './cms/engine/cloudStorage'
import { createMedia } from './cms/engine/media'
import { Users } from './cms/engine/users'
import { createFilmFiles, filmSizeLimit } from './cms/engine/filmFiles'
import { website } from './site/schema'

const baseDir = dirname(fileURLToPath(import.meta.url))
const appUrl = process.env.APP_URL
const databaseURL = process.env.DATABASE_URL
const databaseCA = process.env.DATABASE_CA_BASE64
const secret = process.env.PAYLOAD_SECRET

if (!secret || secret.length < 32) {
  throw new Error('Set PAYLOAD_SECRET to a random secret at least 32 characters long.')
}

if (!appUrl || new URL(appUrl).origin !== appUrl) {
  throw new Error('Set APP_URL to the exact browser origin, without a trailing slash.')
}
if (!databaseURL) throw new Error('Set DATABASE_URL to the PostgreSQL connection string.')
if (databaseCA && [...new URL(databaseURL).searchParams.keys()].some((key) => key.startsWith('ssl'))) {
  throw new Error('Remove SSL query parameters from DATABASE_URL when DATABASE_CA_BASE64 is set.')
}

function publication(req: PayloadRequest) {
  return req.payload.findGlobal({ slug: website.slug, depth: 0, draft: false, overrideAccess: true, req })
}

export default buildConfig({
  secret,
  serverURL: appUrl,
  csrf: [appUrl],
  admin: {
    user: Users.slug,
    importMap: { baseDir },
    components: { afterNavLinks: ['/editor/AdminNav#AdminNav'] },
  },
  collections: [
    Users,
    createMedia(async (req) => website.publishedMedia(await publication(req))),
    createFilmFiles(async (req) => {
      const site = await publication(req)
      if (site._status !== 'published') return []
      const motionFilms = site.motion?.visible ? (site.motion.films ?? []).flatMap((film) =>
        film.sourceType === 'upload' && typeof film.videoFile === 'number' ? [film.videoFile] : []) : []
      const productFilms = site.collection?.visible ? (site.collection.products ?? []).flatMap((product) =>
        (product.gallery ?? []).flatMap((item) =>
          item.mediaType === 'video' && typeof item.videoFile === 'number' ? [item.videoFile] : [])) : []
      return [...new Set([...motionFilms, ...productFilms])]
    }),
  ],
  globals: [website.global],
  plugins: [cloudStorage()],
  db: postgresAdapter({
    pool: {
      connectionString: databaseURL,
      ...(databaseCA ? { ssl: { ca: Buffer.from(databaseCA, 'base64'), rejectUnauthorized: true } } : {}),
      ...(process.env.NETLIFY === 'true' ? { max: 3 } : {}),
    },
    push: false,
    migrationDir: resolve(baseDir, 'cms/migrations'),
  }),
  typescript: { outputFile: resolve(baseDir, 'payload-types.ts') },
  upload: { limits: { fileSize: filmSizeLimit }, abortOnLimit: true },
  graphQL: { disable: true },
  sharp,
})
