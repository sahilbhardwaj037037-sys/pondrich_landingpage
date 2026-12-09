'use client'

import { reloadSite, saveSite, uploadImage } from '@/cms/actions'
import { VisualEditor } from '@/editor/VisualEditor'
import type { Snapshot } from '@/editor/types'
import { SitePage } from './SitePage'
import type { SiteContent } from './content'

export function VisualSite({ initial, dashboardHref }: { initial: Snapshot<SiteContent>; dashboardHref: string }) {
  return <VisualEditor initial={initial} dashboardHref={dashboardHref}
    actions={{ reload: reloadSite, save: saveSite, upload: uploadImage }}
    render={(content, editing) => <SitePage content={content} editing={editing} />}
  />
}
