import { cache } from 'react'
import type { Metadata } from 'next'
import { readPublished } from '@/cms/content'
import { SitePage } from '@/site/SitePage'
import { mediaSrc } from '@/site/components/shared'
import { brandDefaults } from '@/site/defaults'

export const dynamic = 'force-dynamic'

const publishedSite = cache(readPublished)

export async function generateMetadata(): Promise<Metadata> {
  const site = await publishedSite()
  const identity = site?.content.identity ?? brandDefaults
  const image = site && (mediaSrc(site.content.identity.socialImage) ||
    (site.content.hero.visible && mediaSrc(site.content.hero.slides[0]?.image)))
  return {
    title: identity.seoTitle,
    description: identity.seoDescription,
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website', siteName: identity.brand, url: '/',
      title: identity.seoTitle, description: identity.seoDescription,
      images: [image || '/brand/pondrich-landscape.webp'],
    },
  }
}

export default async function Page() {
  const published = await publishedSite()
  return published ? <SitePage content={published.content} origin={process.env.APP_URL} /> : (
    <main className="shell section-space"><h1>Pondrich Clothing</h1><p>Coming soon.</p></main>
  )
}
