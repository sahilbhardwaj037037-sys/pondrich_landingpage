import type { Website } from '@/payload-types'
import type { website } from './schema'

export type SiteContent = Pick<Website, (typeof website.contentKeys)[number]>
