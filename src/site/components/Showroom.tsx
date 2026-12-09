import { safeHref } from '@/cms/engine/values'
import { Block, Icon, imageField, textField, type SiteProps } from './shared'

function googleMaps(value: string | null | undefined, embed = false) {
  const href = safeHref(value)
  if (!href?.startsWith('https://')) return
  const url = new URL(href)
  if (embed) return url.hostname === 'www.google.com' && url.pathname.startsWith('/maps/embed') ? href : undefined
  if (url.hostname === 'maps.app.goo.gl' || url.hostname === 'maps.google.com'
    || (['www.google.com', 'google.com'].includes(url.hostname) && /^\/maps(?:\/|$)/.test(url.pathname))) return href
}

export function Showroom(props: SiteProps) {
  const { showroom } = props.content
  const select = (site: SiteProps['content']) => site.showroom
  const directions = googleMaps(showroom.directions)
  const embed = googleMaps(showroom.mapEmbed, true)

  return <Block id="showroom" label="Showroom" props={props} select={select} className="showroom">
    <div className="shell showroom-layout">
      <div className="showroom-photo reveal">
        {imageField(props, 'Showroom photo', select, 'image', { sizes: '(min-width: 900px) 55vw, 100vw' })}
        {showroom.illustrative && <span className="showroom-credit">Showroom concept</span>}
      </div>
      <div className="showroom-copy">
        <p className="eyebrow">{textField(props, 'Showroom eyebrow', select, 'eyebrow')}</p>
        <h2>{textField(props, 'Showroom heading', select, 'heading')}</h2>
        <p className="showroom-description">{textField(props, 'Showroom description', select, 'description', true)}</p>
        <address><Icon name="pin" /><span>
          <strong>{textField(props, 'Showroom locality', select, 'locality')}</strong>
          {textField(props, 'Street address', select, 'address', true)}
        </span></address>
        {embed ? <iframe className="location-map" src={embed} title="Pondrich showroom map"
          loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /> :
          <div className="map-placeholder"><span><Icon name="pin" />
            {textField(props, 'Map placeholder', select, 'mapPlaceholder')}</span></div>}
        {props.editing ? <div className="editable-links">
          {textField(props, 'Directions label', select, 'directionLabel')}
          {textField(props, 'Google Maps directions URL', select, 'directions')}
          {textField(props, 'Google Maps embed URL', select, 'mapEmbed')}
        </div> : directions
          ? <a className="button button-dark" href={directions} target="_blank" rel="noreferrer">{showroom.directionLabel}</a>
          : <button className="button button-outline" type="button" disabled>{showroom.directionLabel}</button>}
      </div>
    </div>
  </Block>
}
