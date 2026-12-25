import { decodeHTML } from 'entities'
import { isInStock } from '~/utils/stock'
import { withSwellImageWidth } from '~/utils/swellImage'

type SeoProduct = {
  name?: string
  description?: string | null
  meta_title?: string | null
  meta_description?: string | null
  sku?: string | null
  price?: number
  currency?: string | null
  stock_level?: number | null
  stock_status?: string | null
  images?: Array<{ file?: { url?: string } | null }> | null
}

const BRAND = 'La Bête'
const SHARE_IMAGE_WIDTH = 1000

// Swell descriptions are HTML with named entities (&eacute;, &nbsp;); meta tags and JSON-LD need plain text.
export function htmlToText(html: string): string {
  return decodeHTML(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
}

// Swell's meta_title is authored with the brand suffix already, so only the fallback adds it.
export function productTitle(product: SeoProduct): string {
  return product.meta_title || `${product.name} | ${BRAND}`
}

export function productDescription(product: SeoProduct): string {
  return product.meta_description || (product.description ? htmlToText(product.description) : '')
}

export function productImageUrls(product: SeoProduct): string[] {
  return (product.images ?? [])
    .map(image => withSwellImageWidth(image?.file?.url, SHARE_IMAGE_WIDTH))
    .filter((url): url is string => Boolean(url))
}

export function productJsonLd(product: SeoProduct, url: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: productDescription(product) || undefined,
    image: productImageUrls(product),
    sku: product.sku || undefined,
    brand: { '@type': 'Brand', name: BRAND },
    offers: {
      '@type': 'Offer',
      url,
      price: product.price,
      priceCurrency: product.currency || 'CAD',
      availability: isInStock(product) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  }
}
