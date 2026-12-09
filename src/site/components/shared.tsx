import type { CSSProperties, ReactNode } from 'react'
import type { Editing, SectionStyle } from '@/editor/types'
import type { FilmFile, Media } from '@/payload-types'
import type { SiteContent } from '../content'

export type SiteProps = { content: SiteContent; editing?: Editing<SiteContent>; origin?: string }
type ImageValue = Media | number | null | undefined
type Binding<T> = (content: SiteContent) => T

export function textField<K extends string>(
  props: SiteProps, label: string, select: Binding<Partial<Record<K, string | null>>>, key: K,
  multiline = false,
) {
  const value = select(props.content)[key] ?? ''
  return props.editing?.text({
    label, value, multiline, display: value || label,
    change: (draft, value) => { select(draft)[key] = value },
  }) ?? value
}

export function mediaSrc(image: ImageValue) {
  return typeof image === 'object' && image?.filename
    ? `/api/media/file/${encodeURIComponent(image.filename)}`
    : undefined
}

export function filmFileSrc(video: FilmFile | number | null | undefined) {
  return typeof video === 'object' && video?.filename
    ? `/api/film-files/file/${encodeURIComponent(video.filename)}`
    : undefined
}

export function Photo({ image, eager, position, sizes }: {
  image?: ImageValue; eager?: boolean; position?: string; sizes?: string
}) {
  const src = mediaSrc(image)
  if (!src || !image || typeof image === 'number') return <div className="photo-placeholder" aria-hidden="true" />
  const variants = [image.sizes?.small, image.sizes?.medium]
    .flatMap((size) => size?.filename && size.width
      ? [`/api/media/file/${encodeURIComponent(size.filename)} ${size.width}w`] : [])
  return <img src={src} alt={image.alt} width={image.width ?? undefined} height={image.height ?? undefined}
    loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async"
    sizes={variants.length ? sizes ?? '100vw' : undefined}
    srcSet={variants.length && image.width ? [...variants, `${src} ${image.width}w`].join(', ') : undefined}
    style={{ objectPosition: position }} />
}

export function imageField<K extends string>(
  props: SiteProps, label: string, select: Binding<Partial<Record<K, ImageValue>>>, key: K,
  options?: { eager?: boolean; position?: string; sizes?: string },
) {
  const value = select(props.content)[key]
  return props.editing?.image({
    label, value, change: (draft, image) => { select(draft)[key] = image },
  }) ?? <Photo image={value} {...options} />
}

export function Block({ id, label, className, props, select, children }: {
  id: string; label: string; className?: string; props: SiteProps; select: Binding<SectionStyle>; children: ReactNode
}) {
  const settings = select(props.content)
  if (!settings.visible && !props.editing) return null
  return <section id={id} className={className} aria-label={label}
    style={{ '--section-bg': settings.background, color: settings.foreground } as CSSProperties}>
    {props.editing?.section({ label, select })}
    {children}
  </section>
}

export function whatsappHref(phone: string | null | undefined, message?: string) {
  if (!phone || !/^[1-9]\d{7,14}$/.test(phone)) return
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${phone}${text}`
}

const paths = {
  menu: <path d="M4 8h16M4 16h16" />,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  home: <><path d="m3 10 9-7 9 7v10H3z" /><path d="M9 20v-6h6v6" /></>,
  hanger: <><path d="M10 7a2 2 0 1 1 3.4 1.4L12 10v1L3 16a1.4 1.4 0 0 0 .7 2.6h16.6A1.4 1.4 0 0 0 21 16l-9-5" /></>,
  pin: <><path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0Z" /><circle cx="12" cy="9" r="2.4" /></>,
  chat: <><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.3-4.5A8.5 8.5 0 1 1 20.5 11.5Z" /><path d="M8 9c.5 3.4 2.5 5 6 5.5l1.3-1.5-2-1.2-1 1c-1.2-.5-2-1.4-2.5-2.5l1-1L9.6 7.5Z" /></>,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  prev: <path d="m15 5-7 7 7 7" />,
  next: <path d="m9 5 7 7-7 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  pause: <path d="M9 5v14M15 5v14" />,
  play: <path d="m9 5 10 7-10 7z" />,
  muted: <path d="M12 5 7 9H3v6h4l5 4zM16 10l5 5m0-5-5 5" />,
  sound: <path d="M12 5 7 9H3v6h4l5 4zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />,
}

export function Icon({ name }: { name: keyof typeof paths }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
    strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export function linksFor({ identity, collection, showroom, motion }: SiteProps['content']) {
  return [
    { id: 'home', label: identity.homeLabel, icon: 'home', visible: true },
    { id: 'collection', label: identity.collectionLabel, icon: 'hanger', visible: collection.visible },
    { id: 'showroom', label: identity.visitLabel, icon: 'pin', visible: showroom.visible },
    { id: 'motion', label: identity.motionLabel, icon: 'play', visible: motion.visible },
  ] as const
}

