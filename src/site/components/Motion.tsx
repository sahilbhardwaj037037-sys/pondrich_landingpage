'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { safeHref } from '@/cms/engine/values'
import { instagramVideo } from '../social'
import { InstagramFilm } from './InstagramFilm'
import { Block, Icon, imageField, mediaSrc, textField, type SiteProps } from './shared'

function useVisibleFilms(rail: RefObject<HTMLDivElement | null>, enabled: boolean, version: string) {
  const [ratios, setRatios] = useState<Record<number, number>>({})
  useEffect(() => {
    if (!enabled || !rail.current || !('IntersectionObserver' in window)) return
    const cards = rail.current.querySelectorAll<HTMLElement>('[data-film]')
    const observer = new IntersectionObserver((entries) => {
      setRatios((previous) => {
        const next = { ...previous }
        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.film)
          next[index] = entry.intersectionRatio
        }
        return next
      })
    }, { threshold: [0, 0.35, 0.65, 0.8, 1] })
    cards.forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [rail, enabled, version])
  return ratios
}

type Film = NonNullable<SiteProps['content']['motion']['films']>[number]

function playableFile(film: Film) {
  if (film.sourceType === 'instagram') return
  if (film.sourceType === 'upload') {
    const video = film.videoFile
    return typeof video === 'object' && video?.filename
      ? `/api/film-files/file/${encodeURIComponent(video.filename)}`
      : undefined
  }
  return safeHref(film.video)
}

export function Motion(props: SiteProps) {
  const { motion, identity } = props.content
  const rail = useRef<HTMLDivElement>(null)
  const videos = useRef(new Map<number, HTMLVideoElement>())
  const [current, setCurrent] = useState<number | null>(null)
  const [manual, setManual] = useState<{ index: number; playing: boolean } | null>(null)
  const [sound, setSound] = useState<number | null>(null)
  const [activeInstagram, setActiveInstagram] = useState<number | null>(null)
  const [failed, setFailed] = useState<number[]>([])
  const films = motion.films ?? []
  const ratios = useVisibleFilms(rail, !props.editing && Boolean(motion.visible),
    films.map((film, index) => failed.includes(index) ? '' : playableFile(film) ?? film.instagramUrl).join('|'))
  const select = (site: SiteProps['content']) => site.motion
  const instagram = safeHref(identity.instagram)

  const instagramVisible = activeInstagram !== null && (ratios[activeInstagram] ?? 0) >= 0.35
  const manualVisible = manual && (ratios[manual.index] ?? 0) >= 0.35
  const automatic = films.reduce<number | null>((best, film, index) => {
    const ratio = ratios[index] ?? 0
    if (!playableFile(film) || failed.includes(index) || ratio < 0.65) return best
    return best === null || ratio > (ratios[best] ?? 0) ? index : best
  }, null)

  useEffect(() => {
    if (activeInstagram !== null && !instagramVisible) setActiveInstagram(null)
  }, [activeInstagram, instagramVisible])

  useEffect(() => {
    if (manual && !manualVisible) setManual(null)
  }, [manual, manualVisible])

  useEffect(() => {
    if (props.editing || !motion.visible) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    function syncPlayback() {
      const preferred = manualVisible ? (manual?.playing ? manual.index : null) : reduced.matches ? null : automatic
      const target = document.hidden || instagramVisible ? null : preferred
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
  }, [automatic, manual, manualVisible, instagramVisible, props.editing, motion.visible])

  function toggleFilm(index: number) {
    const video = videos.current.get(index)
    if (!video) return
    setActiveInstagram(null)
    setManual({ index, playing: video.paused })
    if (video.paused) {
      for (const [otherIndex, other] of videos.current) if (otherIndex !== index) other.pause()
      video.muted = sound !== index
      void video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  function toggleSound(index: number) {
    const video = videos.current.get(index)
    if (!video) return
    const next = sound === index ? null : index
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
        {films.map((film, index) => {
          const selectFilm = (site: SiteProps['content']) => site.motion.films![index]
          const src = playableFile(film)
          const reel = film.sourceType === 'instagram' ? instagramVideo(film.instagramUrl) : undefined
          const poster = mediaSrc(film.poster)
          const external = safeHref(film.externalLink)
          const captions = safeHref(film.captions)
          const ready = src && !failed.includes(index)
          return <article className="film-card" key={film.id ?? index}>
            <div className="film-frame" data-film={ready || reel ? index : undefined}>
              {!props.editing && ready ? <>
                <video ref={(video) => {
                  if (video) videos.current.set(index, video)
                  else videos.current.delete(index)
                }} src={src} poster={poster} playsInline loop muted
                  preload={!poster && (ratios[index] ?? 0) > 0 ? 'metadata' : 'none'}
                  aria-label={film.caption}
                  onPlay={() => setCurrent(index)} onPause={() => setCurrent((current) => current === index ? null : current)}
                  onError={() => setFailed((failed) => [...failed, index])}>
                  {captions && <track src={captions} kind="captions" label="English" srcLang="en" default />}
                </video>
                <div className="film-controls">
                  <button type="button" className="icon-button" aria-label={`${current === index ? 'Pause' : 'Play'} ${film.caption}`}
                    onClick={() => toggleFilm(index)}><Icon name={current === index ? 'pause' : 'play'} /></button>
                  <button type="button" className="icon-button" aria-label={sound === index ? 'Mute film' : 'Unmute film'}
                    onClick={() => toggleSound(index)}><Icon name={sound === index ? 'sound' : 'muted'} /></button>
                </div>
              </> : !props.editing && reel ? <InstagramFilm key={reel} url={reel} caption={film.caption}
                poster={film.poster} active={activeInstagram === index && instagramVisible}
                activate={() => setActiveInstagram(index)} />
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
