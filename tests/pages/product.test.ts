import { renderToString } from '@vue/server-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createSSRApp, h, ref, Suspense } from 'vue'
import ProductPage from '~/pages/products/product/[slug].vue'

const get = vi.fn()
const fetchProductsBySlugs = vi.fn()
const setRecommended = vi.fn()
const product = { id: 'p1', name: 'Collier Gabon', slug: 'collier-gabon', price: 80, stock_level: 1, up_sells: [] }

vi.mock('v-lazy-image', () => ({ default: () => null }))

beforeEach(() => {
  get.mockReset()
  fetchProductsBySlugs.mockReset()
  setRecommended.mockReset()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('computed', computed)
  vi.stubGlobal('defineI18nRoute', () => {})
  vi.stubGlobal('useHead', () => {})
  vi.stubGlobal('useSeoMeta', () => {})
  vi.stubGlobal('useI18n', () => ({ locale: ref('fr') }))
  vi.stubGlobal('useRoute', () => ({ params: { slug: 'collier-gabon' }, path: '/produits/produit/collier-gabon' }))
  vi.stubGlobal('useRouter', () => ({}))
  vi.stubGlobal('useRequestURL', () => new URL('https://labete.test'))
  vi.stubGlobal('useLocalePath', () => () => '/produits')
  vi.stubGlobal('usePriceFormat', () => (price: number) => `${price} $`)
  vi.stubGlobal('useProductApi', () => ({ get }))
  vi.stubGlobal('useProductStore', () => ({ fetchProductsBySlugs, setRecommended, getProductRecommended: null }))
  vi.stubGlobal('useAsyncData', async (_key: string, handler: (nuxtApp: object) => Promise<unknown>) => {
    try {
      return { data: ref(await handler({ runWithContext: (fn: () => unknown) => fn() })), error: ref() }
    } catch (error) {
      return { data: ref(), error: ref(error) }
    }
  })
  vi.stubGlobal('createError', (input: object) => Object.assign(new Error('nuxt'), input))
})

async function render() {
  const app = createSSRApp({ render: () => h(Suspense, null, { default: () => h(ProductPage) }) })
  app.component('AddToCart', () => h('button'))
  Object.assign(app.config.globalProperties, { $t: (key: string) => key, $i18n: { locale: 'fr' } })
  app.config.warnHandler = () => {}
  let failure: unknown
  app.config.errorHandler = (error) => { failure = error }
  const html = await renderToString(app)
  if (failure) throw failure
  return html
}

describe('Product page', () => {
  it('renders the product once Swell has answered', async () => {
    get.mockResolvedValue(product)

    expect(await render()).toContain('Collier Gabon</h1>')
  })

  // swell-js gives null; the preview proxy's 204 gives an empty body
  it.each([null, undefined, ''])('answers 404 when Swell returns %j', async (missing) => {
    get.mockResolvedValue(missing)

    await expect(render()).rejects.toMatchObject({ statusCode: 404, fatal: true })
  })

  it('answers 502, not 404, when the product cannot be fetched', async () => {
    get.mockRejectedValue(new TypeError('fetch failed'))

    await expect(render()).rejects.toMatchObject({ statusCode: 502, fatal: true })
  })

  it('still renders the product when the related products fail', async () => {
    get.mockResolvedValue(product)
    fetchProductsBySlugs.mockRejectedValue(new TypeError('fetch failed'))

    expect(await render()).toContain('Collier Gabon</h1>')
    // Or the previous product's recommendations would stay on screen
    expect(setRecommended).toHaveBeenCalledWith(null)
  })
})
