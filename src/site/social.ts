import { safeHref } from '@/cms/engine/values'

export const orderTemplate = `Hi Pondrich! I'm interested in this product:

Product: {productName}
Product ID: {productId}
Product Link: {productUrl}

Could you please share its price, available sizes and ordering details?

Thank you!`

function instagramPath(value: unknown) {
  const href = safeHref(value)
  if (!href?.startsWith('https://')) return
  const url = new URL(href)
  if (url.port || !['instagram.com', 'www.instagram.com'].includes(url.hostname)) return
  return url.pathname
}

export function instagramVideo(value: unknown) {
  const path = instagramPath(value)
  const match = path?.match(/^\/(reel|p|tv)\/([A-Za-z0-9_-]{5,32})\/?$/)
  return match ? `https://www.instagram.com/${match[1]}/${match[2]}/` : undefined
}

export function instagramProfile(value: unknown) {
  const path = instagramPath(value)
  const handle = path?.match(/^\/([A-Za-z0-9_.]{1,30})\/?$/)?.[1]
  if (!handle || /^(accounts|direct|explore|reels?|p|tv|stories)$/i.test(handle)) return
  return { url: `https://www.instagram.com/${handle}/`, dm: `https://ig.me/m/${handle}` }
}

export function orderMessage(
  template: string | undefined | null,
  product: { name: string; productId?: string | null; productUrl?: string | null; illustrative?: boolean | null },
  origin: string,
) {
  const link = safeHref(product.productUrl)
  const values = {
    productName: product.name,
    productId: product.productId?.trim(),
    productUrl: link ? new URL(link, origin).href : undefined,
  }
  const message = (template || orderTemplate).split(/\r?\n/)
    .filter((line) => {
      const tokens = Object.keys(values).filter((token) => line.includes(`{${token}}`)) as (keyof typeof values)[]
      return !tokens.length || tokens.some((token) => Boolean(values[token]))
    })
    .join('\n')
    .replace(/\{(productName|productId|productUrl)\}/g, (_, token: keyof typeof values) => values[token] ?? '')
    .trim()

  return product.illustrative
    ? `${message}\n\nI saw this styling concept and would like to know whether you carry something similar.`
    : message
}
