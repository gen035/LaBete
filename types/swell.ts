// Built on the swell-js types, which mark nearly every product field optional. The app reads the
// snake_case names. Fields listed here again are the ones Swell also returns as `null`.
import type { Category as SwellJsCategory, Product as SwellJsProduct } from 'swell-js'

export type Product = Omit<SwellJsProduct, 'bundle' | 'sku'> & {
  bundle?: boolean | null
  sku?: string | null
  /** Set by the preview server route only: `true` for a draft, which cannot be bought. */
  preview_only?: boolean
}

export type ProductListResponse = {
  results: Product[]
  count?: number
  page?: number
  page_count?: number
}

export type Category = Omit<SwellJsCategory, 'description' | 'images' | 'meta_description' | 'meta_title' | 'parent_id' | 'top_id'> & {
  description?: string | null
  images?: SwellJsCategory['images'] | null
  meta_description?: string | null
  meta_title?: string | null
  parent_id?: string | null
  top_id?: string | null
}
