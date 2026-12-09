'use server'

import { APIError, createLocalReq } from 'payload'
import type { EditorCommand, EditorResult } from '@/editor/types'
import type { SiteContent } from '@/site/content'
import { website } from '@/site/schema'
import { readEditor, readPublished } from './content'
import { adminSession } from './engine/session'
import { imageSizeLimit, imageTypes } from './engine/values'

function message(error: unknown) {
  if (error instanceof APIError && error.status < 500) {
    const details = (error.data as { errors?: { message: string }[] } | null)?.errors
    return details?.map(({ message }) => message).join(' ') || error.message
  }
  console.error(error)
  return 'The change could not be saved. Try again.'
}

export async function reloadSite(): Promise<EditorResult<SiteContent>> {
  const editor = await readEditor()
  if (!editor) return { error: 'Sign in again to continue editing.' }
  return editor.snapshot ? { snapshot: editor.snapshot } : { error: 'There is no website content yet.' }
}

export async function saveSite(action: EditorCommand, revision: string, content: SiteContent): Promise<EditorResult<SiteContent>> {
  const session = await adminSession()
  if (!session) return { error: 'Sign in again to continue editing.' }
  if (!['draft', 'publish', 'reset'].includes(action) || typeof revision !== 'string') return { error: 'Unknown editing action.' }

  try {
    const { payload, user, requestHeaders } = session
    const req = await createLocalReq({ req: { headers: requestHeaders }, user }, payload)
    const source = action === 'reset' ? (await readPublished())?.content : content
    if (!source) return { error: 'Publish the website before resetting a draft.' }

    await payload.updateGlobal({
      slug: website.slug,
      depth: 0,
      req,
      overrideAccess: false,
      overrideLock: false,
      context: { editorRevision: revision },
      draft: action !== 'publish',
      data: { ...website.writeData(source), _status: action === 'publish' ? 'published' : 'draft' },
    })
    return reloadSite()
  } catch (error) {
    return { error: message(error) }
  }
}

export async function uploadImage(form: FormData) {
  const session = await adminSession()
  if (!session) return { error: 'Sign in again to continue editing.' }
  const file = form.get('file')
  const alt = form.get('alt')

  if (!(file instanceof File) || !file.size || file.size > imageSizeLimit || !imageTypes.includes(file.type)) {
    return { error: 'Choose a JPEG, PNG, WebP, or AVIF image up to 5 MB.' }
  }
  if (typeof alt !== 'string' || !alt.trim() || alt.trim().length > 140) {
    return { error: 'Enter alternative text of up to 140 characters.' }
  }

  try {
    const { payload, user } = session
    const image = await payload.create({
      collection: 'media',
      user,
      overrideAccess: false,
      data: { alt: alt.trim() },
      file: {
        name: file.name,
        mimetype: file.type,
        size: file.size,
        data: Buffer.from(await file.arrayBuffer()),
      },
    })
    return { image }
  } catch (error) {
    return { error: message(error) }
  }
}
