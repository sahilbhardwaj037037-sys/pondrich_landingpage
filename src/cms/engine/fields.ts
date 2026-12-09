import type { Field, UploadField } from 'payload'

import { colorPattern, safeHref } from './values'

export function plainText(name: string, maxLength: number, multiline = false): Field {
  const settings = {
    name,
    required: true as const,
    maxLength,
    validate: (value: unknown) => (
      typeof value === 'string' && value.trim() && value.length <= maxLength
        ? true : `Enter 1–${maxLength} characters.`
    ),
  }
  return multiline ? { ...settings, type: 'textarea' } : { ...settings, type: 'text' }
}

export const colorField = (name: string, defaultValue: string): Field => ({
  name,
  type: 'text',
  defaultValue,
  required: true,
  admin: { description: 'Use a six-digit hex color, for example #F8F1E6.' },
  validate: (value: unknown) => (
    typeof value === 'string' && colorPattern.test(value) ? true : 'Enter a six-digit hex color.'
  ),
})

export const sectionSettings = (background: string, foreground: string): Field[] => [
  { name: 'visible', type: 'checkbox', defaultValue: true },
  colorField('background', background),
  colorField('foreground', foreground),
]

export const imageField = (name = 'image', required = true): UploadField => ({
  name,
  type: 'upload',
  relationTo: 'media',
  required,
})

export const linkField = (name: string): Field => ({
  name,
  type: 'text',
  required: true,
  maxLength: 240,
  admin: { description: 'Enter a site path, a page anchor, or an HTTPS URL.' },
  validate: (value: unknown) => (
    typeof value === 'string' && value.length <= 240 && safeHref(value)
      ? true : 'Enter a site path, page anchor, or HTTPS URL of up to 240 characters.'
  ),
})
