import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { cloudStorageEnabled } from '@/cms/engine/cloudStorage'
import { readEditor } from '@/cms/content'
import { website } from '@/site/schema'
import { VisualSite } from '@/site/VisualSite'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Visual editor',
  robots: { index: false, follow: false },
}

export default async function Page() {
  const editor = await readEditor()
  if (!editor) redirect('/admin/login?redirect=%2Fedit')
  const dashboardHref = `/admin/globals/${website.slug}`
  if (!editor.snapshot) {
    return <main className="site-width details">
      <h1>Create your first page.</h1>
      <p>Add content in <Link href={dashboardHref}>the Payload dashboard</Link> or run the starter seed.</p>
    </main>
  }
  return <VisualSite initial={editor.snapshot} dashboardHref={dashboardHref} cloudUploads={cloudStorageEnabled} />
}
