'use client'

import { useRef, useState } from 'react'
import { Block, Icon, Photo, imageField, textField, type SiteProps } from './shared'
import { OrderActions } from './OrderActions'

export function Collection(props: SiteProps) {
  const { collection, identity } = props.content
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState(0)
  const [photo, setPhoto] = useState(0)
  const product = collection.products[selected]
  const images = product ? [product.image, ...(product.gallery ?? []).map((item) => item.image)].filter(Boolean) : []
  const origin = props.origin ?? 'http://localhost:3002'
  const select = (site: SiteProps['content']) => site.collection

  return <Block id="collection" label="Featured collection" props={props} select={select} className="collection">
    <div className="shell section-space">
      <header className="section-intro">
        <p className="eyebrow">{textField(props, 'Collection eyebrow', select, 'eyebrow')}</p>
        <h2>{textField(props, 'Collection heading', select, 'heading')}</h2>
        <p>{textField(props, 'Collection description', select, 'description')}</p>
      </header>
      <div className="product-grid">
        {collection.products.map((entry, index) => {
          const selectProduct = (site: SiteProps['content']) => site.collection.products[index]
          const picture = imageField(props, `${entry.name} photo`, selectProduct, 'image', {
            sizes: '(min-width: 1200px) 280px, (min-width: 900px) 23vw, 46vw',
          })
          return <article key={entry.id ?? index} className="product-card">
            {props.editing ? <div className="product-photo">{picture}</div> :
              <button type="button" className="product-photo" aria-haspopup="dialog"
                aria-label={`Quick view: ${entry.name}`}
                onClick={() => {
                  setSelected(index)
                  setPhoto(0)
                  dialog.current?.showModal()
                }}>
                {picture}
                <span className="quick-view-icon"><Icon name="plus" /></span>
              </button>}
            <div className="product-label">
              <h3>{textField(props, 'Product name', selectProduct, 'name')}</h3>
              <p>{textField(props, 'Product category', selectProduct, 'category')}</p>
              {props.editing && <>
                <p>{textField(props, 'Product description', selectProduct, 'description', true)}</p>
                <p>{textField(props, 'Product details', selectProduct, 'details', true)}</p>
              </>}
            </div>
            {!props.editing && <OrderActions identity={identity} product={entry} origin={origin} />}
          </article>
        })}
      </div>
      {(props.editing || (collection.illustrativeNote && collection.products.some((item) => item.illustrative))) &&
        <p className="demo-note">{textField(props, 'Concept photo note', select, 'illustrativeNote')}</p>}
    </div>
    {!props.editing && <dialog className="product-dialog" ref={dialog} aria-labelledby="quick-view-title"
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      {product && <div className="quick-view" key={product.id ?? selected}>
        <button type="button" className="icon-button dialog-close" aria-label="Close quick view"
          onClick={() => dialog.current?.close()}><Icon name="close" /></button>
        <div className="quick-view-image"><Photo image={images[photo]} sizes="(min-width: 700px) 380px, 100vw" />
          {images.length > 1 && <div className="gallery-controls">
            <button className="icon-button" type="button" aria-label="Previous product photo"
              onClick={() => setPhoto((photo + images.length - 1) % images.length)}><Icon name="prev" /></button>
            <span aria-live="polite">{photo + 1} / {images.length}</span>
            <button className="icon-button" type="button" aria-label="Next product photo"
              onClick={() => setPhoto((photo + 1) % images.length)}><Icon name="next" /></button>
          </div>}
        </div>
        <div className="quick-view-content">
          <p className="eyebrow">{product.category}</p>
          <h2 id="quick-view-title">{product.name}</h2>
          <p>{product.description}</p>
          {product.details && <p>{product.details}</p>}
          {product.illustrative && <p className="demo-note">{collection.illustrativeNote || 'Styling concept'}</p>}
          <OrderActions identity={identity} product={product} origin={origin} quickView />
        </div>
      </div>}
    </dialog>}
  </Block>
}
