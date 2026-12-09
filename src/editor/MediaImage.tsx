import type { ImgHTMLAttributes } from 'react'
import type { Media } from '@/payload-types'

export function MediaImage({
  image, ...props
}: { image?: Media | number | null } & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
  if (!image || typeof image === 'number' || !image.filename) return null
  const src = `/api/media/file/${encodeURIComponent(image.filename)}`
  return <img src={src} alt={image.alt} {...props} />
}
