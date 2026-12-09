'use client'

import { useEffect, useRef, useState } from 'react'
import { safeHref } from '@/cms/engine/values'
import { Block, Icon, imageField, textField, type SiteProps } from './shared'

export function Hero(props: SiteProps) {
  const { slides } = props.content.hero
  const editing = Boolean(props.editing)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [focused, setFocused] = useState(false)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const count = slides?.length ?? 0
  const active = count ? index % count : 0

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (editing || paused || hover || focused || count < 2 || reducedMotion.matches) return
    const timer = window.setInterval(() => {
      if (!document.hidden && !reducedMotion.matches) setIndex((current) => (current + 1) % count)
    }, 6800)
    return () => window.clearInterval(timer)
  }, [editing, paused, hover, focused, count, active])

  if (!count) return null
  function move(delta: number) {
    setIndex((current) => (current + count + delta) % count)
  }

  return <Block id="campaign" label="Campaign" className="campaign" props={props} select={(site) => site.hero}>
    <div className="hero" aria-roledescription="carousel" aria-label="Pondrich campaign"
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setFocused(true)} onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
      onTouchStart={(event) => {
        const touch = event.touches[0]
        if (touch) touchStart.current = { x: touch.clientX, y: touch.clientY }
      }}
      onTouchEnd={(event) => {
        const start = touchStart.current
        const touch = event.changedTouches[0]
        touchStart.current = null
        if (!start || !touch) return
        const delta = touch.clientX - start.x
        if (Math.abs(delta) > 46 && Math.abs(delta) > Math.abs(touch.clientY - start.y)) move(delta < 0 ? 1 : -1)
      }}>
      {slides.map((slide, position) => {
        const current = active === position
        const select = (site: SiteProps['content']) => site.hero.slides[position]
        const heading = textField(props, 'Campaign heading', select, 'heading')
        const href = safeHref(slide.href)
        const cta = textField(props, 'Campaign button', select, 'cta')
        return <div key={slide.id ?? position} className={`hero-slide${current ? ' is-current' : ''}`}
          inert={!current} aria-hidden={!current}>
          <div className="hero-image">
            {(current || position === 0 || !editing) && imageField(props, 'Campaign image', select, 'image', {
              eager: position === 0, position: `${slide.focalX}% ${slide.focalY}%`,
              sizes: '(max-width: 899px) max(100vw, 105svh, 690px), 100vw',
            })}
          </div>
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow hero-eyebrow">{textField(props, 'Campaign eyebrow', select, 'eyebrow')}</p>
              {current ? <h1>{heading}</h1> : <p className="hero-heading">{heading}</p>}
              <p className="hero-subtitle">{textField(props, 'Campaign subtitle', select, 'subtitle')}</p>
              {editing ? <div className="hero-edit-links">{cta} {textField(props, 'CTA destination', select, 'href')}</div>
                : href && <a className="button button-light" href={href}>{cta}</a>}
              {editing && <div className="hero-edit-links">
                {(['focalX', 'focalY'] as const).map((axis) => <span key={axis}>{props.editing?.number({
                  label: axis === 'focalX' ? 'Horizontal focal point' : 'Vertical focal point',
                  value: slide[axis], format: (value) => `${axis}: ${value}%`,
                  change: (draft, value) => { select(draft)[axis] = Math.min(100, Math.max(0, value)) },
                })}</span>)}
              </div>}
            </div>
          </div>
          {slide.illustrative && <span className="hero-credit">Concept photography</span>}
        </div>
      })}
      {count > 1 && <div className="hero-controls" aria-label="Campaign controls">
        <div className="hero-dots">
          {slides.map((slide, position) => <button type="button" key={slide.id ?? position}
            className="slide-dot" aria-label={`Show slide ${position + 1}`} aria-current={position === active ? 'true' : undefined}
            onClick={() => setIndex(position)} />)}
        </div>
        <div className="hero-arrows">
          {!editing && <button className="icon-button rotation-button" type="button"
            aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'} onClick={() => setPaused(!paused)}>
            <Icon name={paused ? 'play' : 'pause'} />
          </button>}
          <button className="icon-button desktop-arrow" type="button" aria-label="Previous slide" onClick={() => move(-1)}><Icon name="prev" /></button>
          <button className="icon-button desktop-arrow" type="button" aria-label="Next slide" onClick={() => move(1)}><Icon name="next" /></button>
        </div>
      </div>}
    </div>
  </Block>
}
