import type { ReactNode } from 'react'
import type { Media } from '@/payload-types'

export type Snapshot<Content> = {
  content: Content
  revision: string
  status: 'draft' | 'published'
}

type Binding<Content, Value> = {
  label: string
  value: Value
  change: (draft: Content, value: NonNullable<Value>) => void
}

export type TextBinding<Content> = Binding<Content, string> & { multiline?: boolean; display?: string }
export type ImageBinding<Content> = Omit<Binding<Content, Media | number | null | undefined>, 'change'> & {
  change: (draft: Content, value: Media) => void
}
export type NumberBinding<Content> = Binding<Content, number> & { format?: (value: number) => string }
export type SectionStyle = { visible?: boolean | null; background: string; foreground: string }

export type SectionBinding<Content> = {
  label: string
  select: (content: Content) => SectionStyle
}

export type Editing<Content> = {
  text: (binding: TextBinding<Content>) => ReactNode
  image: (binding: ImageBinding<Content>) => ReactNode
  number: (binding: NumberBinding<Content>) => ReactNode
  section: (binding: SectionBinding<Content>) => ReactNode
}

export type EditorCommand = 'draft' | 'publish' | 'reset'
export type EditorResult<Content> = { snapshot: Snapshot<Content>; error?: never } | { snapshot?: never; error: string }

export type EditorActions<Content> = {
  reload: () => Promise<EditorResult<Content>>
  save: (command: EditorCommand, revision: string, content: Content) => Promise<EditorResult<Content>>
  upload: (form: FormData) => Promise<{ image?: Media; error?: string }>
}
