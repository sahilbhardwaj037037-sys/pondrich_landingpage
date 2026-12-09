'use client'

import { useEffect, useRef, useState } from 'react'
import { safeHref } from '@/cms/engine/values'
import { Icon, imageField, linksFor, textField, whatsappHref, type SiteProps } from './shared'

export function Navigation(props: SiteProps) {
  const { identity } = props.content
  const drawer = useRef<HTMLDialogElement>(null)
  const links = linksFor(props.content).filter(({ visible }) => visible)
  const instagram = safeHref(identity.instagram)
  const logo = imageField(props, 'Brand logo', (site) => site.identity, 'logo', { eager: true, sizes: '56px' })
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="brand-header">
      <div className="header-inner">
        <button type="button" className="icon-button menu-trigger" aria-label="Open navigation" aria-haspopup="dialog"
          onClick={() => drawer.current?.showModal()}><Icon name="menu" /></button>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.slice(1).map(({ id, label }) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
        {props.editing ? <div className="brand-lockup">{logo}</div> :
          <a className="brand-lockup" href="#home" aria-label={`${identity.brand} home`}>
            <span className="brand-mark">{logo}</span>
            <span className="brand-wordmark">{identity.brand.replace(/ clothing$/i, '')}<span>{identity.tagline}</span></span>
          </a>}
        <div className="header-social">
          {props.editing ? textField(props, 'Instagram URL', (site) => site.identity, 'instagram')
            : instagram && <a className="icon-button" href={instagram} target="_blank" rel="noreferrer"
                aria-label="Pondrich on Instagram"><Icon name="instagram" /></a>}
        </div>
      </div>
    </header>
    <dialog className="nav-drawer" ref={drawer} aria-label="Main navigation"
      onClick={(event) => { if (event.target === event.currentTarget) drawer.current?.close() }}>
      <div className="drawer-inner">
        <div className="drawer-head"><span>{identity.brand}</span>
          <button type="button" className="icon-button" aria-label="Close navigation"
            onClick={() => drawer.current?.close()}><Icon name="close" /></button></div>
        <nav aria-label="Drawer navigation">
          {links.map(({ id, label }) => <a key={id} href={`#${id}`} onClick={() => drawer.current?.close()}>{label}</a>)}
        </nav>
        {instagram && <a className="drawer-social" href={instagram} target="_blank" rel="noreferrer"><Icon name="instagram" /> Instagram</a>}
      </div>
    </dialog>
  </>
}

export function MobileNav({ content }: { content: SiteProps['content'] }) {
  const [active, setActive] = useState('home')
  const links = linksFor(content).slice(0, 3).filter(({ visible }) => visible)
  const phone = whatsappHref(content.identity.whatsapp)

  useEffect(() => {
    const ids = ['home', 'collection', 'showroom', 'motion']
    function update() {
      const line = window.innerHeight * 0.45
      const current = ids.findLast((id) => {
        const section = document.getElementById(id)
        return section && section.getBoundingClientRect().top < line
      })
      setActive(current ?? 'home')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [content.collection.visible, content.showroom.visible, content.motion.visible])

  return <nav className="mobile-nav" aria-label="Quick navigation">
    {links.map(({ id, label, icon }) => <a key={id} href={`#${id}`}
      aria-current={active === id ? 'location' : undefined} onClick={() => setActive(id)}>
      <Icon name={icon} /><span>{label}</span></a>)}
    {phone ? <a href={phone} target="_blank" rel="noreferrer"><Icon name="chat" /><span>WhatsApp</span></a>
      : <span className="nav-unavailable" aria-disabled="true" title="Business number pending">
          <Icon name="chat" /><span>WhatsApp</span></span>}
  </nav>
}
