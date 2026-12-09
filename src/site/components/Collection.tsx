'use client'

import { useRef, useState } from 'react'
import { Block, Icon, Photo, imageField, textField, type SiteProps } from './shared'
import { OrderActions } from './OrderActions'
import { ProductGallery, productCover } from './ProductGallery'

export function Collection(props: SiteProps) {
  const { collection, identity } = props.content
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState(0)
  const [open, setOpen] = useState(false)
  const product = collection.products[selected]
  const origin = props.origin ?? 'http://localhost:3002'
  const select = (site: SiteProps['content']) => site.collection

  function pauseQuickView() {
    dialog.current?.querySelector('video')?.pause()
  }

  function closeQuickView() {
    pauseQuickView()
    dialog.current?.close()
  }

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
          const sizes = '(min-width: 1200px) 280px, (min-width: 900px) 23vw, 46vw'
          const picture = props.editing ? imageField(props, `${entry.name} photo`, selectProduct, 'image', { sizes })
            : <Photo image={productCover(entry)} sizes={sizes} />
          return <article key={entry.id ?? index} className="product-card">
            {props.editing ? <div className="product-photo">{picture}</div> :
              <button type="button" className="product-photo" aria-haspopup="dialog"
                aria-label={`Quick view: ${entry.name}`}
                onClick={() => {
                  setSelected(index)
                  setOpen(true)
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
    {!props.editing && <dialog className="product-dialog" ref={dialog} aria-labelledby="quick-view-title" onCancel={pauseQuickView} onClose={() => setOpen(false)}
      onClick={(event) => { if (event.target === event.currentTarget) closeQuickView() }}>
      {product && <div className="quick-view" key={product.id ?? selected}>
        <button type="button" className="icon-button dialog-close" aria-label="Close quick view"
          onClick={closeQuickView}><Icon name="close" /></button>
        {open && <ProductGallery product={product} />}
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
