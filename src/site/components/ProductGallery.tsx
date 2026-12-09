'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { Media } from '@/payload-types'
import { Icon, Photo, filmFileSrc, mediaSrc, type SiteProps } from './shared'

type Product = SiteProps['content']['collection']['products'][number]
type GalleryItem =
  | { key: string; type: 'image'; image: Media }
  | { key: string; type: 'video'; src: string; poster?: Media | number | null }

function populated(image: Media | number | null | undefined): image is Media {
  return typeof image === 'object' && Boolean(image?.filename)
}

export function productCover(product: Product) {
  if (populated(product.image)) return product.image
  return product.gallery?.find((item) => item.mediaType !== 'video' && populated(item.image))?.image
}

function galleryItems(product: Product) {
  const items = (product.gallery ?? []).flatMap<GalleryItem>((row, index) => {
    const key = row.id ?? String(index)
    if (row.mediaType === 'video') {
      const src = filmFileSrc(row.videoFile)
      return src ? [{ key, type: 'video', src, poster: row.poster }] : []
    }
    return populated(row.image) ? [{ key, type: 'image', image: row.image }] : []
  })
  if (populated(product.image)) {
    const coverId = product.image.id
    if (!items.some((item) => item.type === 'image' && item.image.id === coverId)) {
      items.unshift({ key: 'cover', type: 'image', image: product.image })
    }
  }
  return items
}

function ProductClip({ item, name }: { item: Extract<GalleryItem, { type: 'video' }>; name: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  useLayoutEffect(() => {
    const element = video.current
    if (!element) return
    if (element.getAttribute('src') !== item.src) element.setAttribute('src', item.src)
    return () => {
      element.pause()
      element.removeAttribute('src')
      element.load()
    }
  }, [item.src])

  if (failed) return <>
    <Photo image={item.poster} sizes="380px" />
    <span className="product-video-error" role="status">Video unavailable</span>
  </>

  return <>
    <video ref={video} src={item.src} poster={mediaSrc(item.poster)} controls playsInline preload="metadata"
      aria-label={`${name} product video`} onPlay={() => setStarted(true)} onError={() => setFailed(true)} />
    {!started && <button type="button" className="icon-button product-video-play" aria-label="Play product video"
      onClick={() => { void video.current?.play().catch(() => {}) }}><Icon name="play" /></button>}
  </>
}

export function ProductGallery({ product }: { product: Product }) {
  const gallery = galleryItems(product)
  const cover = productCover(product)
  const coverId = populated(cover) ? cover.id : undefined
  const [index, setIndex] = useState(() => Math.max(0,
    gallery.findIndex((item) => item.type === 'image' && item.image.id === coverId)))
  const touch = useRef<{ x: number; y: number } | null>(null)
  const active = gallery[index]

  function step(delta: number) {
    if (gallery.length > 1) setIndex((index) => (index + delta + gallery.length) % gallery.length)
  }

  return <div className={`quick-view-image product-gallery${active?.type === 'video' ? ' has-video' : ''}`}
    role="group" aria-label="Product media" tabIndex={gallery.length > 1 ? 0 : undefined}
    onKeyDown={(event) => {
      if (event.target !== event.currentTarget) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        step(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }}
    onTouchStart={(event) => {
      const point = event.touches[0]
      touch.current = event.touches.length === 1 && point ? { x: point.clientX, y: point.clientY } : null
    }}
    onTouchCancel={() => { touch.current = null }}
    onTouchEnd={(event) => {
      const start = touch.current
      const end = event.changedTouches[0]
      touch.current = null
      if (!start || !end) return
      const x = end.clientX - start.x
      const y = end.clientY - start.y
      if (Math.abs(x) >= 45 && Math.abs(x) > Math.abs(y) * 1.4) step(x < 0 ? 1 : -1)
    }}>
    {active?.type === 'video' ? <ProductClip key={active.key} item={active} name={product.name} />
      : <Photo image={active?.image} sizes="(min-width: 700px) 380px, 100vw" />}
    {gallery.length > 1 && <div className="gallery-controls">
      <button className="icon-button" type="button" aria-label="Previous product media"
        onClick={() => step(-1)}><Icon name="prev" /></button>
      <span aria-live="polite">{index + 1} / {gallery.length}{active?.type === 'video' ? ' · Video' : ''}</span>
      <button className="icon-button" type="button" aria-label="Next product media"
        onClick={() => step(1)}><Icon name="next" /></button>
    </div>}
  </div>
}
