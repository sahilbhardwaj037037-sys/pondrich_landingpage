'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { safeHref } from '@/cms/engine/values'
import { instagramVideo } from '../social'
import { InstagramFilm } from './InstagramFilm'
import { Block, Icon, filmFileSrc, imageField, mediaSrc, textField, type SiteProps } from './shared'

function useVisibleFilms(rail: RefObject<HTMLDivElement | null>, enabled: boolean, version: string) {
  const [ratios, setRatios] = useState<Record<string, number>>({})
  useEffect(() => {
    if (!enabled || !rail.current || !('IntersectionObserver' in window)) return
    const cards = rail.current.querySelectorAll<HTMLElement>('[data-film-id]')
    const observer = new IntersectionObserver((entries) => {
      setRatios((previous) => {
        const next = { ...previous }
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.filmId
          if (id) next[id] = entry.intersectionRatio
        }
        return next
      })
    }, { threshold: [0, 0.16, 0.35, 0.55, 0.65, 0.8, 1] })
    cards.forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [rail, enabled, version])
  return ratios
}

type Film = NonNullable<SiteProps['content']['motion']['films']>[number]

function playableFile(film: Film) {
  if (film.sourceType === 'instagram') return
  if (film.sourceType === 'upload') return filmFileSrc(film.videoFile)
  return safeHref(film.video)
}

export function Motion(props: SiteProps) {
  const { motion, identity } = props.content
  const rail = useRef<HTMLDivElement>(null)
  const videos = useRef(new Map<string, HTMLVideoElement>())
  const [current, setCurrent] = useState<string | null>(null)
  const [manual, setManual] = useState<{ id: string; playing: boolean } | null>(null)
  const [sound, setSound] = useState<string | null>(null)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [failedPreviews, setFailedPreviews] = useState<Record<string, string>>({})
  const [failedFiles, setFailedFiles] = useState<Record<string, string>>({})
  const films = (motion.films ?? []).map((film, index) => ({
    film, id: film.id ?? `legacy-film-${index}`, src: playableFile(film),
    reel: film.sourceType === 'instagram' ? instagramVideo(film.instagramUrl) : undefined,
  }))
  const enabled = !props.editing && Boolean(motion.visible)
  const ratios = useVisibleFilms(rail, enabled, JSON.stringify(films.map(({ id }) => id)))
  const select = (site: SiteProps['content']) => site.motion
  const instagram = safeHref(identity.instagram)

  const manualVisible = manual && (ratios[manual.id] ?? 0) >= 0.35
  const instagramPreviews = films.filter(({ id, reel }) => reel && failedPreviews[id] !== reel)
  const retainedPreview = instagramPreviews.some(({ id }) => id === previewId && (ratios[id] ?? 0) >= 0.16)
  const automaticPreview = enabled && !manualVisible
    ? instagramPreviews.find(({ id, film }) => !mediaSrc(film.poster) && (ratios[id] ?? 0) >= 0.55)?.id
    : undefined

  useEffect(() => {
    if (!enabled || !retainedPreview) setPreviewId(automaticPreview ?? null)
  }, [enabled, retainedPreview, automaticPreview])

  const failPreview = useCallback((id: string, url: string) => {
    setFailedPreviews((previous) => ({ ...previous, [id]: url }))
  }, [])

  const automatic = films.reduce<string | null>((best, { id, src }) => {
    const ratio = ratios[id] ?? 0
    if (!src || failedFiles[id] === src || ratio < 0.65) return best
    return best === null || ratio > (ratios[best] ?? 0) ? id : best
  }, null)

  useEffect(() => {
    if (manual && !manualVisible) setManual(null)
  }, [manual, manualVisible])

  useEffect(() => {
    if (props.editing || !motion.visible) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    function syncPlayback() {
      const preferred = manualVisible ? (manual?.playing ? manual.id : null) : reduced.matches ? null : automatic
      const target = document.hidden || retainedPreview ? null : preferred
      for (const [index, video] of videos.current) {
        if (index !== target) video.pause()
      }
      if (target === null) return
      const video = videos.current.get(target)
      if (video?.paused) {
        if (!manualVisible) {
          video.muted = true
          setSound(null)
        }
        void video.play().catch(() => {})
      }
    }
    syncPlayback()
    document.addEventListener('visibilitychange', syncPlayback)
    reduced.addEventListener('change', syncPlayback)
    return () => {
      document.removeEventListener('visibilitychange', syncPlayback)
      reduced.removeEventListener('change', syncPlayback)
    }
  }, [automatic, manual, manualVisible, retainedPreview, props.editing, motion.visible])

  function toggleFilm(id: string) {
    const video = videos.current.get(id)
    if (!video) return
    setPreviewId(null)
    setManual({ id, playing: video.paused })
    if (video.paused) {
      for (const [otherIndex, other] of videos.current) if (otherIndex !== id) other.pause()
      video.muted = sound !== id
      void video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  function toggleSound(id: string) {
    const video = videos.current.get(id)
    if (!video) return
    const next = sound === id ? null : id
    for (const [position, element] of videos.current) element.muted = position !== next
    setSound(next)
  }

  function scroll(direction: number) {
    const first = rail.current?.querySelector('article')
    if (first && rail.current) rail.current.scrollBy({ left: direction * (first.offsetWidth + 16) })
  }

  return <Block id="motion" label="Fashion films" className="motion" props={props} select={select}>
    <div className="shell section-space">
      <div className="motion-top">
        <header className="section-intro">
          <p className="eyebrow">{textField(props, 'Motion eyebrow', select, 'eyebrow')}</p>
          <h2>{textField(props, 'Motion heading', select, 'heading')}</h2>
          <p>{textField(props, 'Motion description', select, 'description')}</p>
        </header>
        {films.length > 1 && <div className="film-arrows">
          <button type="button" className="icon-button" aria-label="Previous film" onClick={() => scroll(-1)}><Icon name="prev" /></button>
          <button type="button" className="icon-button" aria-label="Next film" onClick={() => scroll(1)}><Icon name="next" /></button>
        </div>}
      </div>
      <div className="film-rail" ref={rail} aria-label="Fashion films" tabIndex={films.length > 1 ? 0 : undefined}>
        {films.map(({ film, id, src, reel }, index) => {
          const selectFilm = (site: SiteProps['content']) => site.motion.films![index]
          const poster = mediaSrc(film.poster)
          const external = safeHref(film.externalLink)
          const captions = safeHref(film.captions)
          const ready = src && failedFiles[id] !== src
          return <article className="film-card" key={id}>
            <div className="film-frame" data-film-id={id}>
              {!props.editing && ready ? <>
                <video ref={(video) => {
                  if (video) videos.current.set(id, video)
                  else videos.current.delete(id)
                }} src={src} poster={poster} playsInline loop muted
                  preload={!poster && (ratios[id] ?? 0) > 0 ? 'metadata' : 'none'}
                  aria-label={film.caption}
                  onPlay={() => setCurrent(id)} onPause={() => setCurrent((current) => current === id ? null : current)}
                  onError={() => setFailedFiles((previous) => ({ ...previous, [id]: src }))}>
                  {captions && <track src={captions} kind="captions" label="English" srcLang="en" default />}
                </video>
                <div className="film-controls">
                  <button type="button" className="icon-button" aria-label={`${current === id ? 'Pause' : 'Play'} ${film.caption}`}
                    onClick={() => toggleFilm(id)}><Icon name={current === id ? 'pause' : 'play'} /></button>
                  <button type="button" className="icon-button" aria-label={sound === id ? 'Mute film' : 'Unmute film'}
                    onClick={() => toggleSound(id)}><Icon name={sound === id ? 'sound' : 'muted'} /></button>
                </div>
              </> : !props.editing && reel ? <InstagramFilm key={reel} url={reel} caption={film.caption}
                poster={film.poster} active={previewId === id}
                failed={failedPreviews[id] === reel} activate={() => { setManual(null); setPreviewId(id) }}
                onUnavailable={failPreview} filmId={id} />
                : imageField(props, 'Film poster', selectFilm, 'poster', { sizes: '360px' })}
              {!props.editing && !ready && !reel && <span className="film-unavailable">Film unavailable</span>}
            </div>
            <div className="film-caption">
              <h3>{external && !props.editing ? <a href={external} target="_blank" rel="noreferrer">{film.caption}</a>
                : textField(props, 'Film caption', selectFilm, 'caption')}</h3>
              {film.illustrative && <span>Motion study</span>}
            </div>
            {props.editing && <div className="editable-links">
              {film.sourceType === 'upload' ? <span>Manage uploaded video in the dashboard.</span>
                : film.sourceType === 'instagram' ? textField(props, 'Instagram video URL', selectFilm, 'instagramUrl')
                : textField(props, 'Video file URL', selectFilm, 'video')}
              {textField(props, 'WebVTT captions URL', selectFilm, 'captions')}
              {textField(props, 'External film link', selectFilm, 'externalLink')}
            </div>}
          </article>
        })}
      </div>
      <div className="motion-cta">
        {props.editing ? textField(props, 'Instagram button label', select, 'instagramLabel')
          : instagram && <a className="button button-outline" href={instagram} target="_blank" rel="noreferrer">
            <Icon name="instagram" />{motion.instagramLabel}</a>}
      </div>
    </div>
  </Block>
}
