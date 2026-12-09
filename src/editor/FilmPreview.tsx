'use client'

import { useField } from '@payloadcms/ui'
import { useEffect, useState } from 'react'
import type { UploadFieldClientComponent } from 'payload'

export const FilmPreview: UploadFieldClientComponent = ({ path }) => {
  const { value } = useField<number | { id?: number }>({ path })
  const id = typeof value === 'object' ? value?.id : value
  const [file, setFile] = useState<{ id: number; filename: string }>()

  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    fetch(`/api/film-files/${id}?depth=0`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => {
        if (typeof result?.filename === 'string' && !controller.signal.aborted) {
          setFile({ id, filename: result.filename })
        }
      }).catch(() => {})
    return () => controller.abort()
  }, [id])

  if (!file || file.id !== id) return null
  return <video key={file.id} controls playsInline preload="none" aria-label="Preview selected product video"
    src={`/api/film-files/file/${encodeURIComponent(file.filename)}`}
    style={{ display: 'block', maxWidth: '100%', width: 275, maxHeight: 335, marginBlock: 12, background: '#211b18' }} />
}
