'use client'

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Media } from '@/payload-types'
import { Icon, Photo } from './shared'

const timeoutMs = 7000
type InstagramEmbeds = { process: () => void }
let script: Promise<InstagramEmbeds> | undefined

function loadInstagram() {
  script ??= new Promise((resolve, reject) => {
    const element = document.createElement('script')
    const timeout = window.setTimeout(fail, timeoutMs)

    function cleanup() {
      window.clearTimeout(timeout)
      element.onload = null
      element.onerror = null
    }

    function fail() {
      cleanup()
      element.remove()
      reject(new Error('Instagram preview script unavailable'))
    }

    element.async = true
    element.src = 'https://www.instagram.com/embed.js'
    element.onload = () => {
      const embeds = (window as Window & { instgrm?: { Embeds?: InstagramEmbeds } }).instgrm?.Embeds
      if (!embeds) return fail()
      cleanup()
      resolve(embeds)
    }
    element.onerror = fail
    document.head.append(element)
  })
  return script
}

class PreviewBoundary extends Component<{ children: ReactNode; unavailable: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.unavailable() }
  render() { return this.state.failed ? null : this.props.children }
}

function InstagramPreview({ url, caption, unavailable }: {
  url: string; caption: string; unavailable: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = ref.current
    if (!host) return
    let disposed = false
    let frame: HTMLIFrameElement | null = null
    const timeout = window.setTimeout(fail, timeoutMs)
    const observer = new MutationObserver(observeFrame)

    function fail() {
      if (!disposed) unavailable()
    }

    function loaded() {
      if (disposed) return
      window.clearTimeout(timeout)
      setReady(true)
    }

    function detachFrame() {
      frame?.removeEventListener('load', loaded)
      frame?.removeEventListener('error', fail)
    }

    function observeFrame() {
      const next = host?.querySelector('iframe') ?? null
      if (next === frame) return
      detachFrame()
      frame = next
      if (frame) {
        frame.title = caption
        frame.addEventListener('load', loaded, { once: true })
        frame.addEventListener('error', fail, { once: true })
      }
    }

    // Meta's script owns this subtree. React only owns the host and the permanent preview beneath it.
    void loadInstagram().then((embeds) => {
      if (disposed) return
      const block = document.createElement('blockquote')
      block.className = 'instagram-media'
      block.setAttribute('data-instgrm-permalink', url)
      block.setAttribute('data-instgrm-version', '14')
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noreferrer'
      link.textContent = `Watch ${caption} on Instagram`
      block.append(link)
      host.replaceChildren(block)
      observer.observe(host, { childList: true, subtree: true })
      embeds.process()
      observeFrame()
    }).catch(fail)

    return () => {
      disposed = true
      window.clearTimeout(timeout)
      observer.disconnect()
      detachFrame()
      host.replaceChildren()
    }
  }, [url, caption, unavailable])

  return <>
    {!ready && <span className="instagram-preview-status" role="status">Loading Instagram preview…</span>}
    <div ref={ref} className="instagram-film-embed" data-ready={ready} aria-hidden={!ready} inert={!ready} />
  </>
}

export function InstagramFilm({ url, caption, poster, active, failed, activate, onUnavailable, filmId }: {
  url: string; caption: string; poster?: Media | number | null; active: boolean; failed: boolean
  activate: () => void; onUnavailable: (id: string, url: string) => void; filmId: string
}) {
  const unavailable = useCallback(() => onUnavailable(filmId, url), [filmId, url, onUnavailable])
  return <div className="instagram-film">
    <div className="instagram-film-poster">
      {poster && typeof poster !== 'number' ? <Photo image={poster} sizes="360px" />
        : <div className="instagram-film-brand"><span>Pondrich</span><small>In Motion</small></div>}
    </div>
    {active && !failed ? <PreviewBoundary unavailable={unavailable}>
      <InstagramPreview key={url} url={url} caption={caption} unavailable={unavailable} />
    </PreviewBoundary> : !failed && <button type="button" className="button button-light instagram-film-play" onClick={activate}>
      <Icon name="play" /> Load preview
    </button>}
    <a className="instagram-film-link" href={url} target="_blank" rel="noreferrer">
      Watch on Instagram
    </a>
  </div>
}
