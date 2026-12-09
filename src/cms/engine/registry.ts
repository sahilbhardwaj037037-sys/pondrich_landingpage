import { sql } from '@payloadcms/db-postgres'
import { APIError, type Field, type GlobalConfig } from 'payload'
import { adminOnly, isAdmin } from './access'
import { sectionSettings } from './fields'

type SectionOptions = { background: string; foreground: string }

export function registerComponent<const Name extends string>(
  name: Name, label: string, fields: Field[], section?: SectionOptions,
) {
  return {
    name, label,
    fields: section ? [...sectionSettings(section.background, section.foreground), ...fields] : fields,
    section: Boolean(section),
  }
}

type Registration = ReturnType<typeof registerComponent>
type ContentRecord = Record<string, unknown>

function record(input: unknown): ContentRecord {
  return input && typeof input === 'object' && !Array.isArray(input) ? input as ContentRecord : {}
}

function uploadID(input: unknown) {
  return typeof input === 'number' ? input : record(input).id
}

// The same registered fields determine what a visual action can write and what
// the public media policy can expose. Payload validates the resulting values.
function project(fields: Field[], input: unknown, media?: Set<number>): ContentRecord {
  const source = record(input)
  const output: ContentRecord = {}
  for (const field of fields) {
    if (!('name' in field) || !Object.hasOwn(source, field.name)) continue
    const value = source[field.name]
    if (field.type === 'upload') {
      const id = value == null ? null : uploadID(value)
      if (typeof id === 'number' && field.relationTo === 'media') media?.add(id)
      output[field.name] = id
    } else if (field.type === 'group') {
      output[field.name] = project(field.fields, value, media)
    } else if (field.type === 'array' && Array.isArray(value)) {
      output[field.name] = value.map((row) => {
        const id = record(row).id
        return { ...project(field.fields, row, media), ...(typeof id === 'string' ? { id } : {}) }
      })
    } else {
      output[field.name] = value
    }
  }
  return output
}

function validateFields(fields: Field[], path: string) {
  for (const field of fields) {
    if (field.type === 'array' || field.type === 'group') {
      if (!('name' in field)) throw new Error(`Use a named group in ${path}.`)
      validateFields(field.fields, `${path}.${field.name}`)
    } else if (field.type === 'upload') {
      if (!['media', 'film-files'].includes(String(field.relationTo)) || field.hasMany) {
        throw new Error(`Use a single registered upload field in ${path}.`)
      }
    } else if (!['text', 'textarea', 'number', 'email', 'checkbox', 'select'].includes(field.type)) {
      throw new Error(`Unsupported registered field type "${field.type}" in ${path}.`)
    }
  }
}

export function defineWebsite<const Slug extends string, const Components extends readonly Registration[]>(
  slug: Slug, label: string, components: Components,
) {
  const names = new Set<string>()
  for (const component of components) {
    if (names.has(component.name)) throw new Error(`Duplicate component name: ${component.name}`)
    names.add(component.name)
    validateFields(component.fields, component.name)
  }

  const global: GlobalConfig = {
    slug,
    label,
    versions: { drafts: { validate: true }, max: 30 },
    access: { read: adminOnly, readVersions: adminOnly, update: adminOnly },
    hooks: {
      beforeOperation: [async ({ operation, overrideAccess, req }) => {
        if (operation !== 'update' || (!overrideAccess && !isAdmin(req.user))) return
        const transaction = await req.transactionID
        const db = transaction ? req.payload.db.sessions?.[transaction]?.db : undefined
        // Serialize writers before the version read and comparison.
        if (db && typeof db === 'object' && 'execute' in db && typeof db.execute === 'function') {
          await db.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${slug}))`)
        }
      }],
      beforeValidate: [({ context, originalDoc }) => {
        if ('editorRevision' in context && context.editorRevision !== originalDoc?.updatedAt) {
          throw new APIError('Another editor saved a newer version. Reload the latest changes before saving.', 409)
        }
      }],
    },
    fields: [{
      type: 'tabs',
      tabs: components.map(({ name, label: tabLabel, fields }) => ({ name, label: tabLabel, fields })),
    }],
  }

  return {
    slug,
    global,
    contentKeys: components.map(({ name }) => name) as Components[number]['name'][],
    writeData(input: unknown) {
      const source = record(input)
      return Object.fromEntries(components.map(({ name, fields }) => [name, project(fields, source[name])]))
    },
    publishedMedia(input: unknown) {
      const source = record(input)
      const ids = new Set<number>()
      if (source._status === 'published') {
        for (const { name, fields, section } of components) {
          if (!section || record(source[name]).visible === true) project(fields, source[name], ids)
        }
      }
      return [...ids]
    },
  }
}
