import type { CSSProperties } from 'react'
import { colorPattern } from '@/cms/engine/values'
import { Collection } from './components/Collection'
import { Announcement, Footer } from './components/Finishing'
import { Hero } from './components/Hero'
import { Motion } from './components/Motion'
import { MobileNav, Navigation } from './components/Navigation'
import { Showroom } from './components/Showroom'
import type { SiteProps } from './components/shared'

export function SitePage(props: SiteProps) {
  const { identity, hero } = props.content
  const tokens = {
    '--paper': colorPattern.test(identity.paper) ? identity.paper : undefined,
    '--ink': colorPattern.test(identity.ink) ? identity.ink : undefined,
    '--accent': colorPattern.test(identity.accent) ? identity.accent : undefined,
    '--heading-font': identity.headingFont === 'classic' ? 'Georgia, serif' : undefined,
  } as CSSProperties

  return <div id="home" className={props.editing ? 'pondrich is-editing' : 'pondrich'} style={tokens}>
    <Navigation {...props} />
    <main id="main">
      {!hero.visible && !props.editing && <h1 className="sr-only">{identity.brand}</h1>}
      <Hero {...props} />
      <Announcement {...props} />
      <Collection {...props} />
      <Showroom {...props} />
      <Motion {...props} />
    </main>
    <Footer {...props} />
    {!props.editing && <MobileNav content={props.content} />}
  </div>
}
