import 'server-only'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import type { Snapshot } from '@/editor/types'
import type { SiteContent } from '@/site/content'
import { website } from '@/site/schema'
import { adminSession } from './engine/session'

async function readSite(payload: Payload, draft: boolean): Promise<Snapshot<SiteContent> | null> {
  const site = await payload.findGlobal({ slug: website.slug, draft, depth: 1, overrideAccess: true })
  if (!site.id || (!draft && site._status !== 'published')) return null
  const content = {} as SiteContent
  for (const key of website.contentKeys) Object.assign(content, { [key]: site[key] })
  return { content, revision: site.updatedAt ?? '', status: site._status ?? 'draft' }
}

export async function readPublished() {
  return readSite(await getPayload({ config }), false)
}

export async function readEditor() {
  const session = await adminSession()
  return session ? { session, snapshot: await readSite(session.payload, true) } : null
}
