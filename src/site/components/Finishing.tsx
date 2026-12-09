import { safeHref } from '@/cms/engine/values'
import { Block, Icon, imageField, linksFor, textField, whatsappHref, type SiteProps } from './shared'

export function Announcement(props: SiteProps) {
  const messages = props.content.announcement.messages
  return <Block id="announcements" label="Announcements" props={props} select={(site) => site.announcement}
    className="announcements">
    {props.editing ? <div className="editable-links">
      {messages.map((item, index) => <span key={item.id ?? index}>
        {textField(props, 'Announcement message', (site) => site.announcement.messages[index], 'message')}
      </span>)}
    </div> : <>
      <input className="sr-only ticker-toggle" type="checkbox" id="pause-announcements" aria-label="Pause scrolling announcements" />
      <label className="ticker-button icon-button" htmlFor="pause-announcements">
        <span className="ticker-pause"><Icon name="pause" /></span>
        <span className="ticker-resume"><Icon name="play" /></span>
      </label>
      <div className="ticker">
      {[0, 1].map((group) => <div className="ticker-group" key={group} aria-hidden={group === 1 ? true : undefined}>
        {Array.from({ length: 3 }, (_, iteration) =>
          messages.map((item, index) => <span className="ticker-label" aria-hidden={iteration > 0 ? true : undefined}
            key={`${iteration}-${item.id ?? index}`}>{item.message}<i aria-hidden="true" /></span>))}
      </div>)}
      </div>
    </>}
  </Block>
}

export function Footer(props: SiteProps) {
  const { content, editing } = props
  if (!content.footer.visible && !editing) return null
  const select = (site: SiteProps['content']) => site.footer
  const instagram = safeHref(content.identity.instagram)
  const phone = whatsappHref(content.identity.whatsapp)

  return <footer className="brand-footer" style={{ backgroundColor: content.footer.background, color: content.footer.foreground }}>
    {editing?.section({ label: 'Footer', select })}
    <div className="footer-artwork">
      {imageField(props, 'Landscape footer artwork', select, 'artwork', { sizes: '(min-width: 900px) 840px, 100vw' })}
    </div>
    <div className="shell footer-content">
      <div>
        <p className="footer-caption">{textField(props, 'Footer caption', select, 'caption')}</p>
        {content.showroom.visible && <p>{content.showroom.address || content.showroom.locality}</p>}
        {(content.footer.contact || editing) && <p>{textField(props, 'Footer contact text', select, 'contact')}</p>}
      </div>
      <nav aria-label="Footer navigation">
        {linksFor(content).filter(({ visible }) => visible).map(({ id, label }) =>
          <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
      <div className="footer-social">
        {instagram && <a className="icon-button" href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
          <Icon name="instagram" /></a>}
        {phone && <a className="icon-button" href={phone} target="_blank" rel="noreferrer" aria-label="WhatsApp">
          <Icon name="chat" /></a>}
      </div>
    </div>
    <p className="shell copyright">{textField(props, 'Copyright', select, 'copyright')}</p>
  </footer>
}
