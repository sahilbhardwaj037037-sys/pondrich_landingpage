'use client'

import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import type { Media } from '@/payload-types'
import { Icon, Photo } from './shared'

function processEmbeds() {
  const instagram = window as Window & { instgrm?: { Embeds?: { process: () => void } } }
  instagram.instgrm?.Embeds?.process()
}

export function InstagramFilm({ url, caption, poster, active, activate }: {
  url: string; caption: string; poster?: Media | number | null; active: boolean; activate: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const [blocked, setBlocked] = useState(false)
  const embedding = active && !blocked

  useEffect(() => {
    const container = host.current
    if (!embedding || !container) return
    // The official script replaces the supplied blockquote. Keep the script's DOM inside this host.
    const block = document.createElement('blockquote')
    block.className = 'instagram-media'
    block.setAttribute('data-instgrm-permalink', url)
    block.setAttribute('data-instgrm-version', '14')
    const fallback = document.createElement('a')
    fallback.href = url
    fallback.target = '_blank'
    fallback.rel = 'noreferrer'
    fallback.textContent = `Watch ${caption} on Instagram`
    block.append(fallback)
    container.replaceChildren(block)
    processEmbeds()
    return () => container.replaceChildren()
  }, [url, caption, embedding])

  return <div className="instagram-film">
    {embedding ? <>
      <div ref={host} className="instagram-film-embed" />
      <Script id="instagram-embed" src="https://www.instagram.com/embed.js" strategy="afterInteractive"
        onReady={processEmbeds} onError={() => setBlocked(true)} />
    </> : <>
      <div className="instagram-film-poster">
        {poster && typeof poster !== 'number' ? <Photo image={poster} sizes="360px" />
          : <span><Icon name="instagram" />{caption}</span>}
      </div>
      {!blocked && <button type="button" className="button button-light instagram-film-play" onClick={activate}>
        <Icon name="play" /> Load video
      </button>}
    </>}
    <a className="instagram-film-link" href={url} target="_blank" rel="noreferrer">
      <Icon name="instagram" /> Open on Instagram
    </a>
  </div>
}
