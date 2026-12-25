import { createApp, createSSRApp, defineComponent, h, ref } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProductCard from '~/components/ProductCard.vue'

const AddToCartStub = defineComponent({
  name: 'AddToCart',
  setup() {
    return () => h('button', { 'data-test': 'add-to-cart' }, 'Add')
  },
})

const ClientOnlyStub = defineComponent({
  name: 'ClientOnly',
  setup(_, { slots }) {
    return () => slots.default?.()
  },
})

const push = vi.fn()

beforeEach(() => {
  push.mockClear()
  vi.stubGlobal('useI18n', () => ({ locale: ref('en') }))
  vi.stubGlobal('useRouter', () => ({ push }))
  vi.stubGlobal('usePriceFormat', () => (amount: number) => `$${amount}`)
})

function setup(app: ReturnType<typeof createApp>, locale = 'en') {
  Object.assign(app.config.globalProperties, { $i18n: { locale }, $t: (key: string) => key })
  app.component('AddToCart', AddToCartStub)
  app.component('ClientOnly', ClientOnlyStub)
  return app
}

async function renderProduct(product: Record<string, unknown>) {
  return renderToString(setup(createSSRApp(ProductCard, { product })))
}

async function renderCard(product: Record<string, unknown>) {
  const root = document.createElement('div')
  root.innerHTML = await renderProduct({ id: 'p', name: 'Ring', price: 30, orig_price: 40, stock_level: 2, stock_status: 'in_stock', ...product })
  return {
    badge: root.querySelector('.product-card__sale')?.textContent,
    prices: [...root.querySelectorAll('.product-card__price')].map(price => ({
      classes: price.className,
      text: price.textContent?.replace(/\s+/g, ' ').trim(),
      original: price.querySelector('s')?.textContent,
    })),
  }
}

describe('ProductCard prices', () => {
  it('shows the price and the struck original price of a sale', async () => {
    expect(await renderCard({ sale: true })).toEqual({
      badge: 'product.sale',
      prices: [{ classes: 'product-card__price price price--sale', text: '$30$40', original: '$40' }],
    })
  })

  it('shows one price outside a sale', async () => {
    expect(await renderCard({ sale: false })).toEqual({
      badge: undefined,
      prices: [{ classes: 'product-card__price price', text: '$30', original: undefined }],
    })
  })

  it.each([false, true])('shows only "sold" for a sold-out product (sale: %s)', async (sale) => {
    expect(await renderCard({ sale, stock_level: 0, stock_status: 'out_of_stock' })).toEqual({
      badge: undefined,
      prices: [{ classes: 'product-card__price price price--sold', text: 'product.sold', original: undefined }],
    })
  })
})

describe('ProductCard stock', () => {
  it.each([null, undefined])('sells a product in stock by its status when the level is %s', async (stock_level) => {
    expect((await renderCard({ sale: false, stock_level })).prices).toEqual([
      { classes: 'product-card__price price', text: '$30', original: undefined },
    ])
  })

  it('is sold out at level 0, whatever the status', async () => {
    expect((await renderCard({ stock_level: 0 })).prices.map(price => price.text)).toEqual(['product.sold'])
  })
})

describe('ProductCard link', () => {
  it.each([
    ['fr', '/produits/produit/bague'],
    ['en', '/en/products/product/bague'],
  ])('opens the %s product page', (locale, path) => {
    vi.stubGlobal('useI18n', () => ({ locale: ref(locale) }))
    const app = setup(createApp(ProductCard, { product: { id: 'p', slug: 'bague', stock_level: 2 } }), locale)
    const root = document.body.appendChild(document.createElement('div'))
    app.mount(root)

    root.querySelector<HTMLElement>('.product-card__link')!.click()

    expect(push.mock.calls).toEqual([[path]])
    app.unmount()
    root.remove()
  })
})

describe('ProductCard preview products', () => {
  it('renders a draft without Add to Cart and uses the image fallback', async () => {
    const html = await renderProduct({
      id: 'draft-1',
      name: 'Draft product',
      active: false,
      preview_only: true,
      stock_level: 2,
    })

    expect(html).not.toContain('data-test="add-to-cart"')
    expect(html).toContain('/product_placeholder.jpg')
  })

  it('keeps Add to Cart for published products', async () => {
    const html = await renderProduct({
      id: 'published-1',
      name: 'Published product',
      active: true,
      preview_only: false,
      stock_level: 2,
    })

    expect(html).toContain('data-test="add-to-cart"')
  })
})
