import config from '@payload-config'
import { REST_DELETE, REST_GET, REST_PATCH, REST_POST, REST_PUT } from '@payloadcms/next/routes'

const get = REST_GET(config)
const post = REST_POST(config)

export async function GET(request: Request, context: Parameters<typeof get>[1]) {
  const response = await get(request, context)
  const { slug } = await context.params
  if (slug?.[1] !== 'file' || !['media', 'film-files'].includes(slug[0])) return response
  // A signed location can refer to unpublished media. Shared caches must never store it.
  const headers = new Headers(response.headers)
  headers.set('Cache-Control', 'private, no-store')
  headers.set('Netlify-CDN-Cache-Control', 'no-store')
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}

export async function POST(request: Request, context: Parameters<typeof post>[1]) {
  const { slug } = await context.params
  const locked = process.env.NETLIFY === 'true' || process.env.PONDRICH_LOCK_REGISTRATION === 'true'
  if (locked && slug?.join('/') === 'users/first-register') {
    return Response.json({ errors: [{ message: 'A production administrator must be provisioned privately.' }] }, { status: 403 })
  }
  return post(request, context)
}
export const PATCH = REST_PATCH(config)
export const PUT = REST_PUT(config)
export const DELETE = REST_DELETE(config)
