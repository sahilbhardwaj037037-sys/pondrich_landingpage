'use client'

import { useState, type MouseEvent } from 'react'
import { instagramProfile, orderMessage } from '../social'
import { Icon, whatsappHref, type SiteProps } from './shared'

type Product = SiteProps['content']['collection']['products'][number]

export function OrderActions({ identity, product, origin, quickView = false }: {
  identity: SiteProps['content']['identity']; product: Product; origin: string; quickView?: boolean
}) {
  const [clipboard, setClipboard] = useState<'copied' | 'manual'>()
  const showWhatsApp = identity.showWhatsAppOrders !== false && product.showWhatsApp !== false
  const showInstagram = identity.showInstagramOrders !== false && product.showInstagram !== false
  const instagram = showInstagram ? instagramProfile(identity.instagram) : undefined
  const whatsapp = showWhatsApp ? whatsappHref(identity.whatsapp, orderMessage(identity.whatsAppTemplate, product, origin)) : undefined
  const instagramMessage = orderMessage(identity.instagramTemplate, product, origin)

  function openInstagram(event: MouseEvent<HTMLAnchorElement>) {
    if (!instagram) return
    // Let the anchor open the destination during the user gesture, including when clipboard permission is denied.
    event.currentTarget.href = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? instagram.dm : instagram.url
    if (!navigator.clipboard?.writeText) {
      setClipboard('manual')
      return
    }
    void navigator.clipboard.writeText(instagramMessage).then(
      () => setClipboard('copied'),
      () => setClipboard('manual'),
    )
  }

  if (!showWhatsApp && !instagram) return null

  const whatsappIcon = <><Icon name="chat" />{quickView && <span>WhatsApp</span>}</>
  return <div className="product-order">
    <div className="product-order-actions">
      {showWhatsApp && (whatsapp ? <a href={whatsapp} target="_blank" rel="noreferrer"
        className="order-action" aria-label={`Order ${product.name} on WhatsApp`} title="Order on WhatsApp">
        {whatsappIcon}
      </a> : <button type="button" disabled className="order-action" aria-label="WhatsApp ordering unavailable"
        title="WhatsApp ordering unavailable">{whatsappIcon}</button>)}
      {instagram && <a href={instagram.url} target="_blank" rel="noreferrer" onClick={openInstagram}
        className="order-action" aria-label={`Order ${product.name} on Instagram`} title="Order on Instagram">
        <Icon name="instagram" />{quickView && <span>Instagram</span>}
      </a>}
    </div>
    {clipboard && <div className="order-feedback">
      <p role="status">{clipboard === 'copied' ? 'Message copied. Paste it in Instagram DM.' : 'Select and copy your enquiry below.'}</p>
      {clipboard === 'manual' && <textarea aria-label="Instagram enquiry message" value={instagramMessage} readOnly
        onFocus={(event) => event.currentTarget.select()} rows={3} />}
      {instagram && <a href={instagram.url} target="_blank" rel="noreferrer">Open Instagram profile</a>}
    </div>}
  </div>
}
