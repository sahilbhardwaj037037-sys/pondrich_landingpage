import { readFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'
import { getPayload } from 'payload'
import { website } from '@/site/schema'
import { brandDefaults } from '@/site/defaults'
import config from '../payload.config'

const payload = await getPayload({ config })

async function asset(path: string, alt: string) {
  const name = basename(path)
  const existing = await payload.find({
    collection: 'media', where: { filename: { equals: name } }, limit: 1,
  })
  if (existing.docs[0]) return existing.docs[0].id
  const data = await readFile(resolve('public', path))
  const image = await payload.create({
    collection: 'media', data: { alt },
    file: { name, mimetype: 'image/webp', data, size: data.length },
  })
  return image.id
}

const editorial = (name: string, alt: string) => asset(`editorial/${name}.webp`, alt)

async function seed() {
  const brandLogo = await asset('brand/pondrich-mark.webp', 'Pondrich Clothing stag emblem')
  const footerArtwork = await asset('brand/pondrich-landscape.webp', 'Pondrich Clothing landscape emblem with gold stag')
  const suede = await editorial('campaign-suede', 'Campaign concept showing a man in a chocolate suede jacket')
  const linen = await editorial('campaign-linen', 'Campaign concept showing a man in an ivory suit against limestone')
  const knit = await editorial('campaign-knit', 'Campaign concept showing a man in a dark knit top beside a timber doorway')
  const jacket = await editorial('jacket', 'Styling concept for a chocolate suede jacket')
  const shirt = await editorial('shirt', 'Styling concept for an ivory button-up shirt')
  const polo = await editorial('polo', 'Styling concept for an oatmeal ribbed polo')
  const trousers = await editorial('trousers', 'Styling concept for charcoal pleated trousers')
  const showroom = await editorial('showroom', 'Concept interior for a menswear boutique with stone and timber')
  const shadow = await editorial('film-shadow', 'Black and white study of a man in a dark overcoat')
  const light = await editorial('film-light', 'Menswear study showing an ivory suit in sunlight')
  const form = await editorial('film-form', 'Menswear study showing a dark knit and stone trousers')
  const cta = { cta: 'Explore Collection', href: '#collection', illustrative: true }
  const concept = { illustrative: true }

  await payload.updateGlobal({
    slug: website.slug,
    data: {
      identity: { ...brandDefaults, logo: brandLogo, socialImage: suede },
      hero: { slides: [
        { eyebrow: 'Pondrich Clothing · Samana', heading: 'Quality Matters.', subtitle: 'Elevate your everyday style.',
          image: suede, focalX: 77, focalY: 8, ...cta },
        { eyebrow: 'The Pondrich Edit', heading: 'A lighter touch.', subtitle: 'Soft tones and easy tailoring.',
          image: linen, focalX: 83, focalY: 29, ...cta },
        { eyebrow: 'The Pondrich Edit', heading: 'After hours.', subtitle: 'Rich neutrals for the way you dress now.',
          image: knit, focalX: 83, focalY: 34, ...cta },
      ] },
      announcement: { messages: [
        { message: 'Quality Matters' }, { message: 'Explore the Pondrich Edit' }, { message: 'Visit us in Samana' },
      ] },
      collection: {
        eyebrow: 'Featured collection', heading: 'The Pondrich Edit',
        description: 'Layered neutrals, clean lines and pieces that work together.',
        illustrativeNote: 'Styling concepts. Visit Pondrich for the current collection.',
        products: [
          { name: 'Suede Jacket', category: 'Outerwear', image: jacket,
            description: 'A chocolate-toned jacket styled with a dark knit and tailored trousers.', ...concept },
          { name: 'Ivory Linen Shirt', category: 'Shirting', image: shirt,
            description: 'An airy button-up styled in a soft ivory palette.', ...concept },
          { name: 'Ribbed Knit Polo', category: 'Knitwear', image: polo,
            description: 'An oatmeal knit polo with an open collar and a fine ribbed texture.', ...concept },
          { name: 'Pleated Trouser', category: 'Tailoring', image: trousers,
            description: 'A charcoal trouser concept with a clean front pleat and a relaxed straight leg.', ...concept },
        ],
      },
      showroom: {
        eyebrow: 'Visit us in Samana', heading: 'The Pondrich Experience',
        description: 'Experience Pondrich in person. Explore the menswear collection and find pieces that feel right on you.',
        image: showroom, locality: 'Samana, Punjab', mapPlaceholder: 'Exact showroom pin coming soon',
        directionLabel: 'Get Directions', ...concept,
      },
      motion: {
        eyebrow: 'Fashion films', heading: 'Pondrich in Motion',
        description: 'Three studies in light, texture and silhouette.',
        instagramLabel: 'Explore on Instagram',
        films: [
          { caption: 'In the Shadows', poster: shadow, video: '/editorial/film-shadow.mp4', ...concept },
          { caption: 'Light on Linen', poster: light, video: '/editorial/film-light.mp4', ...concept },
          { caption: 'Form and Texture', poster: form, video: '/editorial/film-form.mp4', ...concept },
        ],
      },
      footer: {
        artwork: footerArtwork, caption: 'Pondrich Clothing', copyright: '© 2026 Pondrich Clothing.',
      },
      _status: 'published',
    },
  })
  payload.logger.info('Published the Pondrich presentation content.')
}

try {
  const existing = await payload.findGlobal({ slug: website.slug, draft: true, depth: 0 })
  if (existing.id) payload.logger.info('Website content already exists. The seed left it untouched.')
  else await seed()
} finally {
  await payload.destroy()
}
