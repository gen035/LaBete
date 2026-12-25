// Built on the swell-js types, which mark nearly every product field optional. The app reads the
// snake_case names. Fields listed here again are the ones Swell also returns as `null`.
import type {
  Cart as SwellJsCart,
  CartItem as SwellJsCartItem,
  Category as SwellJsCategory,
  Product as SwellJsProduct,
} from 'swell-js'

// The swell-js types also declare a camelCase twin of each field, which neither API returns
type SnakeCaseOnly<T> = { [K in keyof T as K extends Lowercase<K & string> ? K : never]: T[K] }
type SnakeProduct = SnakeCaseOnly<SwellJsProduct>
type SnakeCategory = SnakeCaseOnly<SwellJsCategory>
type SnakeCart = SnakeCaseOnly<SwellJsCart>
type SnakeCartItem = SnakeCaseOnly<SwellJsCartItem>

// `variants` is left out: the storefront returns a paginated list there, not the declared array
export type Product = Omit<SnakeProduct, 'bundle' | 'description' | 'sale_price' | 'shipment_dimensions' | 'sku' | 'variants'> & {
  bundle?: boolean | null
  description?: string | null
  sale_price?: number | null
  shipment_dimensions?: SnakeProduct['shipment_dimensions'] | null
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

export type Category = Omit<SnakeCategory, 'description' | 'images' | 'meta_description' | 'meta_title' | 'parent_id' | 'top_id'> & {
  description?: string | null
  images?: SnakeCategory['images'] | null
  meta_description?: string | null
  meta_title?: string | null
  parent_id?: string | null
  top_id?: string | null
}

// `id`, `price` and `quantity` are on every cart line, though swell-js marks them optional
export type CartItem = Omit<SnakeCartItem, 'id' | 'price' | 'product' | 'quantity' | 'variant'> & {
  id: string
  price: number
  quantity: number
  product?: Product
}

export type Cart = Omit<SnakeCart, 'items'> & {
  items?: CartItem[]
}

// A refused cart request answers its errors in place of the cart. The swell-js types omit this.
export type CartAnswer = (Cart & { errors?: undefined }) | { errors: object }
