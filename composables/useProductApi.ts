import type { Product, ProductListResponse } from '~/types/swell'

type ProductQuery = Record<string, unknown>

type ProductApi = {
  isPreview: boolean
  list: (query?: ProductQuery) => Promise<ProductListResponse>
  get: (id: string, query?: ProductQuery) => Promise<Product | null>
}

export function useProductApi(): ProductApi {
  const config = useRuntimeConfig()
  const nuxtApp = useNuxtApp()
  const isPreview = config.public.swellPreview === true
  const list = (query: ProductQuery = {}): Promise<ProductListResponse> => {
    if (isPreview) return $fetch<ProductListResponse>('/api/products', { query })
    return nuxtApp.$swell.products.list(query)
  }

  const get = (id: string, query: ProductQuery = {}): Promise<Product | null> => {
    if (isPreview) return $fetch<Product | null>(`/api/products/${encodeURIComponent(id)}`, { query })
    return nuxtApp.$swell.products.get(id, query)
  }

  return { isPreview, list, get }
}
