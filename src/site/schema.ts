import type { Field, TextField } from 'payload'
import { colorField, imageField, linkField, plainText } from '@/cms/engine/fields'
import { defineWebsite, registerComponent } from '@/cms/engine/registry'
import { safeHref } from '@/cms/engine/values'
import { instagramProfile, instagramVideo, orderTemplate } from './social'

const optionalText = (name: string, maxLength: number, multiline = false): Field => (
  multiline ? { name, type: 'textarea', maxLength } : { name, type: 'text', maxLength }
)

const optionalLink = (name: string, description?: string): TextField => ({
  name, type: 'text', maxLength: 900,
  admin: { description: description ?? 'Enter an anchor, site path, or HTTPS URL.' },
  validate: (value: unknown) => !value || Boolean(safeHref(value)) || 'Enter an anchor, site path, or HTTPS URL.',
})

const focal = (name: string, defaultValue: number): Field => ({
  name, type: 'number', min: 0, max: 100, defaultValue, required: true,
  admin: { description: 'Image focal point as a percentage from 0 to 100.' },
})

const photo = (name = 'image') => imageField(name, false)
const sample = (description: string): Field => ({
  name: 'illustrative', type: 'checkbox', defaultValue: true, admin: { description },
})

const orderToggle = (name: string, label: string): Field => ({
  name, label, type: 'checkbox', defaultValue: true,
})

const templateField = (name: string, label: string): Field => ({
  name, label, type: 'textarea', defaultValue: orderTemplate, maxLength: 1200,
  admin: { description: 'Use {productName}. Optional placeholders {productId} and {productUrl} work best on separate lines.' },
  validate: (value: unknown) => !value || (typeof value === 'string' && value.length <= 1200 && value.includes('{productName}'))
    || 'Include {productName} and use up to 1,200 characters.',
})

const identity = registerComponent('identity', 'Brand and navigation', [
  plainText('brand', 48), plainText('tagline', 48), photo('logo'),
  {
    name: 'instagram', label: 'Instagram profile URL', type: 'text', required: true, maxLength: 240,
    validate: (value: unknown) => Boolean(instagramProfile(value)) || 'Enter the official Instagram profile URL.',
  },
  plainText('homeLabel', 24), plainText('collectionLabel', 24),
  plainText('visitLabel', 24), plainText('motionLabel', 24),
  {
    name: 'whatsapp', type: 'text',
    admin: { description: 'Verified business number with country code and digits only. Leave blank to disable.' },
    validate: (value: unknown) => !value || /^[1-9]\d{7,14}$/.test(String(value)) || 'Enter 8–15 digits including country code.',
  },
  orderToggle('showWhatsAppOrders', 'Show WhatsApp ordering'),
  orderToggle('showInstagramOrders', 'Show Instagram ordering'),
  templateField('whatsAppTemplate', 'WhatsApp message template'),
  templateField('instagramTemplate', 'Instagram message template'),
  plainText('seoTitle', 90), plainText('seoDescription', 170), photo('socialImage'),
  colorField('paper', '#f6f3ee'), colorField('ink', '#25211e'), colorField('accent', '#937257'),
  { name: 'headingFont', type: 'select', defaultValue: 'editorial', options: [
    { label: 'Cormorant Garamond', value: 'editorial' }, { label: 'Georgia', value: 'classic' },
  ] },
])

const hero = registerComponent('hero', 'Campaign slideshow', [{
  name: 'slides', type: 'array', minRows: 3, maxRows: 4, required: true, fields: [
    plainText('eyebrow', 52), plainText('heading', 60), plainText('subtitle', 125),
    plainText('cta', 32), linkField('href'), photo(),
    focal('focalX', 70), focal('focalY', 45), sample('Mark temporary campaign photography.'),
  ],
}], { background: '#2f2119', foreground: '#fcf8f1' })

const announcement = registerComponent('announcement', 'Announcement strip', [{
  name: 'messages', type: 'array', minRows: 1, maxRows: 8, required: true, fields: [plainText('message', 85)],
}], { background: '#28231f', foreground: '#f3eadf' })

const collection = registerComponent('collection', 'Featured collection', [
  plainText('eyebrow', 35), plainText('heading', 65), plainText('description', 170),
  optionalText('illustrativeNote', 125),
  {
    name: 'products', type: 'array', minRows: 4, maxRows: 6, required: true, fields: [
      plainText('name', 60), plainText('category', 48), plainText('description', 320, true),
      optionalText('details', 300, true),
      { ...photo('image'), label: 'Primary cover image' },
      optionalText('productId', 60),
      optionalLink('productUrl', 'Optional public URL for this product, included in order messages.'),
      orderToggle('showWhatsApp', 'Show WhatsApp action for this product'),
      orderToggle('showInstagram', 'Show Instagram action for this product'),
      {
        name: 'gallery', label: 'Product media gallery', type: 'array', maxRows: 12,
        admin: { description: 'Add and reorder image and video rows. Remove a row to take it out of this product.' },
        fields: [
          {
            name: 'mediaType', type: 'select', defaultValue: 'image', options: [
              { label: 'Image', value: 'image' }, { label: 'Video', value: 'video' },
            ],
            validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
              if (value === 'video') return Boolean(siblingData.videoFile) || 'Choose or upload a product video.'
              if (!value || value === 'image') return Boolean(siblingData.image) || 'Choose or upload a product image.'
              return 'Choose Image or Video.'
            },
          },
          {
            ...photo(), admin: { condition: (_, siblingData) => siblingData.mediaType !== 'video' },
          },
          {
            name: 'videoFile', type: 'upload', relationTo: 'film-files',
            admin: {
              description: 'Upload an MP4 or WebM up to 50 MB or select an uploaded film.',
              condition: (_, siblingData) => siblingData.mediaType === 'video',
              components: { afterInput: ['/editor/FilmPreview#FilmPreview'] },
            },
          },
          {
            ...photo('poster'), label: 'Video poster',
            admin: { condition: (_, siblingData) => siblingData.mediaType === 'video' },
          },
        ],
      },
      sample('Labels the product as a styling concept and asks about similar items in order messages.'),
    ],
  },
], { background: '#f6f3ee', foreground: '#25211e' })

const showroom = registerComponent('showroom', 'Showroom and map', [
  plainText('eyebrow', 35), plainText('heading', 65), plainText('description', 320, true),
  photo(), sample('Mark temporary showroom imagery.'), plainText('locality', 90),
  optionalText('address', 220, true), plainText('mapPlaceholder', 95), plainText('directionLabel', 35),
  optionalLink('directions', 'Verified Google Maps directions URL.'),
  optionalLink('mapEmbed', 'Optional Google Maps embed URL from Share > Embed a map.'),
], { background: '#e7ded3', foreground: '#30251e' })

const motion = registerComponent('motion', 'Pondrich in Motion', [
  plainText('eyebrow', 35), plainText('heading', 65), plainText('description', 175),
  plainText('instagramLabel', 35),
  { name: 'films', type: 'array', maxRows: 8, fields: [
    plainText('caption', 75), photo('poster'),
    {
      name: 'sourceType', type: 'select', options: [
        { label: 'Upload video', value: 'upload' },
        { label: 'Instagram video URL', value: 'instagram' },
        { label: 'Direct video URL', value: 'direct' },
      ],
      admin: { description: 'Choose a source. Existing direct video URLs continue playing without a source selection.' },
      validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) => {
        if (value === 'upload' && !siblingData.videoFile) return 'Choose or upload a video file.'
        if (value === 'instagram' && !instagramVideo(siblingData.instagramUrl)) return 'Enter a valid Instagram Reel or video post URL.'
        if (value === 'direct' && !safeHref(siblingData.video)) return 'Enter a direct video file URL.'
        return !value || (typeof value === 'string' && ['upload', 'instagram', 'direct'].includes(value)) || 'Choose a video source.'
      },
    },
    {
      name: 'videoFile', type: 'upload', relationTo: 'film-files',
      admin: {
        description: 'Upload an MP4 or WebM video up to 50 MB.',
        condition: (_, siblingData) => siblingData.sourceType === 'upload',
      },
    },
    {
      name: 'instagramUrl', label: 'Instagram Reel or video post URL', type: 'text', maxLength: 900,
      admin: {
        description: 'Use the link to a public Reel or video post with embedding enabled.',
        condition: (_, siblingData) => siblingData.sourceType === 'instagram',
      },
      validate: (value: unknown) => !value || Boolean(instagramVideo(value)) || 'Enter an instagram.com Reel or video post URL.',
    },
    {
      ...optionalLink('video', 'Direct URL of an authorized vertical MP4 or WebM, or a local file path.'),
      admin: {
        description: 'Direct URL of an authorized vertical MP4 or WebM, or a local file path.',
        condition: (_, siblingData) => !siblingData.sourceType || siblingData.sourceType === 'direct',
      },
    },
    optionalLink('captions', 'Optional WebVTT track URL for spoken content. Use the same origin when possible.'),
    optionalLink('externalLink'), sample('Mark temporary motion studies.'),
  ] },
], { background: '#f6f3ee', foreground: '#25211e' })

const footer = registerComponent('footer', 'Footer', [
  photo('artwork'), plainText('caption', 85), optionalText('contact', 160), plainText('copyright', 85),
], { background: '#cebdac', foreground: '#29201a' })

export const website = defineWebsite('website', 'Website content', [
  identity, hero, announcement, collection, showroom, motion, footer,
])
