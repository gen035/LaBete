import { createApp, createSSRApp, defineComponent, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { describe, expect, it, vi } from 'vitest'
import AddToCart from '~/components/AddToCart.vue'
import CustomButton from '~/components/CustomButton.vue'

const addCartItem = vi.fn()

vi.mock('~/stores/cart', () => ({
  useCartStore: () => ({
    getCartUpdating: false,
    getCartUpdatingId: null,
    addCartItem,
  }),
}))

const CustomButtonStub = defineComponent({
  props: {
    disabled: Boolean,
    text: String,
  },
  setup(props) {
    return () => h('button', { disabled: props.disabled, 'data-test': 'add-to-cart' }, props.text)
  },
})

async function renderButton(isNonProduction = true, stockStatus = 'in_stock') {
  vi.stubGlobal('useRuntimeConfig', () => ({ public: { swellPreview: isNonProduction } }))

  const app = createSSRApp(AddToCart, {
    product: {
      id: 'published-1',
      stock_status: stockStatus,
      preview_only: false,
    },
  })
  app.config.globalProperties.$t = (key: string) => key
  app.component('CustomButton', CustomButtonStub)
  return renderToString(app)
}

describe('AddToCart availability', () => {
  it('renders a disabled button outside production', async () => {
    const html = await renderButton()

    expect(html).toContain('data-test="add-to-cart"')
    expect(html).toContain('disabled')
  })

  it('renders an enabled button in production', async () => {
    const html = await renderButton(false)

    expect(html).toContain('data-test="add-to-cart"')
    expect(html).not.toContain('disabled')
  })

  it('renders a disabled button for a sold-out product', async () => {
    const html = await renderButton(false, 'out_of_stock')

    expect(html).toContain('disabled')
  })

  // The real CustomButton: the click handler needs the native event from its button.
  function mountButton(product: Record<string, unknown> = {}, isNonProduction = false) {
    addCartItem.mockClear()
    vi.stubGlobal('useRuntimeConfig', () => ({ public: { swellPreview: isNonProduction } }))
    const app = createApp(AddToCart, { product: { id: 'published-1', stock_status: 'in_stock', ...product } })
    app.config.globalProperties.$t = (key: string) => key
    app.component('CustomButton', CustomButton)
    const root = document.body.appendChild(document.createElement('div'))
    app.mount(root)
    const unmount = () => {
      app.unmount()
      root.remove()
    }
    return { button: root.querySelector('button')!, unmount }
  }

  it('adds the product once on click and keeps focus on the button', () => {
    const { button, unmount } = mountButton()

    button.click()

    expect(addCartItem).toHaveBeenCalledExactlyOnceWith({ product_id: 'published-1', quantity: 1, preview_only: false })
    expect(document.activeElement).toBe(button)
    unmount()
  })

  it('marks a draft as preview only', () => {
    const { button, unmount } = mountButton({ preview_only: true })

    button.click()

    expect(addCartItem).toHaveBeenCalledExactlyOnceWith({ product_id: 'published-1', quantity: 1, preview_only: true })
    unmount()
  })

  it.each([
    ['outside production', {}, true],
    ['for a sold-out product', { stock_status: 'out_of_stock' }, false],
  ])('adds nothing %s even from a button forced enabled', (_case, product, isNonProduction) => {
    const { button, unmount } = mountButton(product, isNonProduction)
    button.disabled = false

    button.click()

    expect(addCartItem).not.toHaveBeenCalled()
    unmount()
  })
})
