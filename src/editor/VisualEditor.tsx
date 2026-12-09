'use client'

import Link from 'next/link'
import { useEffect, useState, useTransition, type FormEvent, type ReactNode } from 'react'
import type { Editing, EditorActions, ImageBinding, SectionBinding, Snapshot } from './types'
import { MediaImage } from './MediaImage'
import { InlineField } from './InlineField'
import './editor.css'

type Inspector<Content> = { section: SectionBinding<Content> } | { image: ImageBinding<Content> }

export function VisualEditor<Content>({
  initial, dashboardHref, actions, render,
}: {
  initial: Snapshot<Content>
  dashboardHref: string
  actions: EditorActions<Content>
  render: (content: Content, editing?: Editing<Content>) => ReactNode
}) {
  const [saved, setSaved] = useState(initial)
  const [content, setContent] = useState(initial.content)
  const [preview, setPreview] = useState(false)
  const [inspector, setInspector] = useState<Inspector<Content>>()
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()
  const dirty = JSON.stringify(saved.content) !== JSON.stringify(content)

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function update(change: (draft: Content) => void) {
    setNotice('')
    setError('')
    setContent((current) => {
      const next = structuredClone(current)
      change(next)
      return next
    })
  }

  function sync(action: 'draft' | 'publish' | 'discard' | 'reset') {
    if (action === 'discard' && dirty && !window.confirm('Discard unsaved edits and load the latest saved content?')) return
    if (action === 'reset' && !window.confirm('Replace the saved draft with a copy of the live website?')) return
    setInspector(undefined)
    setNotice('')
    setError('')
    startTransition(async () => {
      try {
        const result = action === 'discard' ? await actions.reload() : await actions.save(action, saved.revision, content)
        if (!result.snapshot) {
          setError(result.error || 'The website could not be updated.')
          return
        }
        setSaved(result.snapshot)
        setContent(result.snapshot.content)
        setNotice({
          draft: 'Draft saved. The live website is unchanged.',
          publish: 'Website published.',
          discard: 'Latest saved content loaded.',
          reset: 'Draft reset to the published content.',
        }[action])
      } catch {
        setError('Could not reach the server. Try again.')
      }
    })
  }

  function replaceImage(event: FormEvent<HTMLFormElement>, binding: ImageBinding<Content>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setError('')
    startTransition(async () => {
      try {
        const result = await actions.upload(data)
        if (!result.image) {
          setError(result.error || 'The image could not be uploaded.')
          return
        }
        const image = result.image
        update((draft) => binding.change(draft, image))
        setInspector(undefined)
        setNotice('Image replaced in the preview. Save or publish to keep it.')
      } catch {
        setError('The upload failed. Choose a supported image up to 5 MB.')
      }
    })
  }

  const editing: Editing<Content> = {
    text: (binding) => <InlineField {...binding} onChange={(value) => update((draft) => binding.change(draft, value))} />,
    number: (binding) => <InlineField label={binding.label} value={String(binding.value)}
      display={binding.format?.(binding.value)} numeric onChange={(value) => {
        if (!/^-?\d+(?:\.\d+)?$/.test(value) || !Number.isFinite(Number(value))) {
          setError('Enter a valid number.')
          return
        }
        update((draft) => binding.change(draft, Number(value)))
      }} />,
    image: (binding) => (
      <button type="button" className="editable-image editable-target"
        onClick={() => { setError(''); setInspector({ image: binding }) }} aria-label={`${binding.value ? 'Replace' : 'Add'} ${binding.label.toLowerCase()}`}>
        <MediaImage image={binding.value} />
        <span className={binding.value ? '' : 'add-image'}>{binding.value ? 'Replace image' : 'Add image'}</span>
      </button>
    ),
    section: (section) => (
      <button type="button" className="section-edit"
        onClick={() => setInspector({ section })}>
        {section.label} settings{section.select(content).visible ? '' : ' · Hidden'}
      </button>
    ),
  }

  const section = inspector && 'section' in inspector ? inspector.section : undefined
  const settings = section?.select(content)
  const image = inspector && 'image' in inspector ? inspector.image : undefined

  return (
    <div className="visual-editor">
      <header className="editor-toolbar">
        <div className="editor-identity">
          <Link href={dashboardHref} onClick={(event) => {
            if (dirty && !window.confirm('Leave the editor and discard unsaved changes?')) event.preventDefault()
          }}>← Dashboard</Link>
          <strong>Visual editor</strong>
          <span>{dirty ? 'Unsaved changes' : saved.status === 'published' ? 'Published' : 'Saved draft'}</span>
        </div>
        <div className="editor-actions">
          <button type="button" onClick={() => { setPreview(!preview); setInspector(undefined) }}
            disabled={pending} aria-pressed={preview}>{preview ? 'Back to editing' : 'Preview'}</button>
          <button type="button" onClick={() => sync('discard')} disabled={pending}>{dirty ? 'Discard unsaved' : 'Reload latest'}</button>
          {saved.status === 'draft' && (
            <button type="button" onClick={() => sync('reset')} disabled={pending}>Reset draft</button>
          )}
          <button type="button" onClick={() => sync('draft')} disabled={pending || !dirty}>Save draft</button>
          <button type="button" className="publish" onClick={() => sync('publish')}
            disabled={pending || (!dirty && saved.status === 'published')}>Publish</button>
        </div>
        {(notice || error || pending) && <p className="editor-message" role={error ? 'alert' : 'status'}>
          {pending ? 'Working…' : error || notice}
        </p>}
      </header>

      <div inert={pending}>
        {render(content, preview ? undefined : editing)}
      </div>

      {inspector && (
        <aside className="editor-inspector" aria-label={section ? `${section.label} settings` : 'Replace image'}>
          <div className="inspector-title">
            <h2>{section ? `${section.label} settings` : image?.label}</h2>
            <button type="button" onClick={() => setInspector(undefined)} disabled={pending} aria-label="Close settings">×</button>
          </div>
          {section && settings && (
            <fieldset disabled={pending}>
              <label className="visibility-control">
                <input type="checkbox" checked={Boolean(settings.visible)}
                  onChange={(event) => {
                    const checked = event.target.checked
                    update((draft) => { section.select(draft).visible = checked })
                  }} /> Show section
              </label>
              {(['background', 'foreground'] as const).map((key) => (
                <label className="color-control" key={key}>
                  {key === 'background' ? 'Background color' : 'Text color'}
                  <input type="color" value={settings[key]}
                    onChange={(event) => {
                      const value = event.target.value
                      update((draft) => { section.select(draft)[key] = value })
                    }} />
                </label>
              ))}
            </fieldset>
          )}
          {image && (
            <form onSubmit={(event) => replaceImage(event, image)}>
              <fieldset disabled={pending}>
                <label>New image
                  <input name="file" type="file" required accept="image/jpeg,image/png,image/webp,image/avif" />
                </label>
                <label>Alternative text
                  <input name="alt" type="text" required maxLength={140} />
                </label>
                <button className="publish" type="submit">Replace in preview</button>
              </fieldset>
            </form>
          )}
        </aside>
      )}
    </div>
  )
}
