import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, h, nextTick, onMounted, ref, useId, watch, type App } from 'vue'
import { createMemoryHistory, createRouter, RouterLink, useRoute } from 'vue-router'
import Cart from '~/components/Cart.vue'
import Notification from '~/components/Notification.vue'
import { useCartStore } from '~/stores/cart'

const apps: App[] = []
let now: number
const line = (id: string, stock = 3, name = 'Bijou de test') => ({
  id,
  product_id: `product-${id}`,
  quantity: 1,
  price: 45,
  price_total: 45,
  discount_total: 0,
  product: { name, slug: 'bague', stock_level: stock, images: [{ file: { url: '/x.jpg' } }] },
})
let items: ReturnType<typeof line>[]
let totals: Record<string, number>
const removeItem = vi.fn()
const listProducts = vi.fn()

beforeEach(() => {
  now = 1e12
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  setActivePinia(createPinia())
  items = [line('line-1')]
  totals = {}
  removeItem.mockReset().mockImplementation(async (id: string) => ({ items: items = items.filter(item => item.id !== id) }))
  listProducts.mockReset().mockResolvedValue({ results: [] })
  const globals = { computed, ref, watch, nextTick, onMounted, useId, useRoute }
  for (const [name, value] of Object.entries(globals)) vi.stubGlobal(name, value)
  vi.stubGlobal('useI18n', () => ({ t: (key: string) => key }))
  vi.stubGlobal('useLocalePath', () => (to: 'products' | { params: { slug: string } }) =>
    typeof to === 'string' ? '/produits' : `/produits/produit/${to.params.slug}`)
  vi.stubGlobal('usePriceFormat', () => String)
  vi.stubGlobal('useRuntimeConfig', () => ({ public: { swellPreview: false } }))
  vi.stubGlobal('useNuxtApp', () => ({
    $swell: { cart: { get: async () => ({ items, ...totals }), removeItem }, products: { list: listProducts } },
  }))
})

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

async function mountCart(path = '/contact') {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:page(.*)*', component: { render: () => null } }],
  })
  router.push(path)
  await router.isReady()

  const app = createApp(Cart)
  app.use(router)
  app.config.globalProperties.$t = (key: string) => key
  app.component('ClientOnly', (_props, { slots }) => slots.default?.())
  app.component('NuxtLink', RouterLink)
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  apps.push(app)

  const cart = useCartStore()
  const open = async () => {
    cart.setCartOpened(true)
    await nextTick()
    now++ // Vue drops a click made in the same millisecond as the render
  }
  const dialog = () => root.querySelector('dialog')!
  // What the browser does with Escape on a modal dialog, which happy-dom leaves out
  const escape = async () => {
    dialog().dispatchEvent(new Event('cancel', { cancelable: true }))
    dialog().close()
    await nextTick()
  }
  return { app, root, router, cart, dialog, open, escape }
}

describe('Cart drawer', () => {
  it('closes with its close button', async () => {
    const { root, cart, open } = await mountCart()
    await open()

    root.querySelector<HTMLButtonElement>('button.cart__close')!.click()

    expect(cart.getCartOpened).toBe(false)
  })

  it('closes with Escape', async () => {
    const { cart, open, escape } = await mountCart()
    await open()

    await escape()

    expect(cart.getCartOpened).toBe(false)
  })

  it('closes on a route change', async () => {
    const { router, cart, open } = await mountCart()
    await open()

    await router.push('/marque')
    await nextTick()

    expect(cart.getCartOpened).toBe(false)
  })

  it.each(['/produits/produit/bague', '/contact'])('closes on a product click from %s', async (path) => {
    const { root, router, cart, open } = await mountCart(path)
    await open()

    root.querySelector<HTMLElement>('.cart-line__link')!.click()
    await vi.waitFor(() => expect(cart.getCartOpened).toBe(false))

    expect(router.currentRoute.value.path).toBe('/produits/produit/bague')
  })

  it('gives focus back to the control that opened it', async () => {
    const { open, escape } = await mountCart()
    const button = document.body.appendChild(document.createElement('button'))
    button.focus()
    await open()
    expect(document.activeElement?.id).toBe('sidebar-cart')

    await escape()

    expect(document.activeElement).toBe(button)
  })

  it('falls back to a header control when the opener was removed', async () => {
    const { open, escape } = await mountCart()
    const header = document.body.appendChild(document.createElement('button'))
    header.className = 'mobile-bar__cart'
    const opener = document.body.appendChild(document.createElement('button'))
    opener.focus()
    await open()
    opener.remove()

    await escape()

    expect(document.activeElement).toBe(header)
  })

  it('asks for a focus ring after Escape but not after a pointer close', async () => {
    const { root, open, escape } = await mountCart()
    const button = document.body.appendChild(document.createElement('button'))
    button.focus()
    const focus = vi.spyOn(button, 'focus')

    await open()
    root.querySelector('button.cart__close')!.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()
    expect(focus).toHaveBeenLastCalledWith({ focusVisible: false, preventScroll: true })

    await open()
    await escape()
    expect(focus).toHaveBeenLastCalledWith({ focusVisible: true, preventScroll: true })
  })

  it('falls back to the desktop header cart button', async () => {
    const { open, escape } = await mountCart()
    const header = document.body.appendChild(document.createElement('button'))
    header.className = 'header__cart'
    await open()

    await escape()

    expect(document.activeElement).toBe(header)
  })

  it.each([null, undefined])('does not call a line with a %s stock level unavailable', async (level) => {
    // Swell answers `null` for a level, which the helper's inferred type rules out
    items = [{ ...line('line-1'), product: { ...line('line-1').product, stock_level: level as unknown as number } }]
    const { root, open } = await mountCart()
    await open()

    expect(root.querySelector('.cart-line__unavailable')).toBeNull()
    expect(root.querySelector('.cart-line__link')).not.toBeNull()
  })

  it('links a product under its full name', async () => {
    items = [line('line-1', 3, 'Boucles d’oreilles en cuir perforé')]
    const { root, open } = await mountCart()
    await open()

    const link = root.querySelector('.cart-line a')!

    expect(link.getAttribute('href')).toBe('/produits/produit/bague')
    expect(link.textContent).toBe('Boucles d’oreilles en cuir perforé')
    expect(root.querySelector('button.cart-line__remove')!.getAttribute('aria-label'))
      .toBe('cart.delete Boucles d’oreilles en cuir perforé')
  })

  it('leaves a modified click on the open product to the browser', async () => {
    const { root, cart, open } = await mountCart('/produits/produit/bague')
    await open()
    // happy-dom would follow the link itself
    root.addEventListener('click', event => event.preventDefault())

    root.querySelector('.cart-line__link')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }))

    expect(cart.getCartOpened).toBe(true)
  })

  it('offers only removal for an unavailable product', async () => {
    items = [line('line-1', 0)]
    const { root, open } = await mountCart()
    await open()

    const controls = root.querySelectorAll('.cart-line a, .cart-line button, .cart-line [tabindex]')

    expect(controls).toHaveLength(1)
    expect(controls[0]!.getAttribute('aria-label')).toBe('cart.unavailable, cart.delete Bijou de test')
    controls[0]!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(removeItem).toHaveBeenCalledWith('line-1')
  })

  it('keeps the taxes and shipping of a visit to checkout out of the subtotal', async () => {
    totals = { sub_total: 125, discount_total: 0, tax_total: 18.7188, shipment_total: 5, grand_total: 148.72 }
    const { root, open } = await mountCart()
    await new Promise(resolve => setTimeout(resolve))
    await open()

    const row = [...root.querySelectorAll('.cart__row')]
      .find(row => row.firstElementChild?.textContent === 'cart.subtotal')!

    expect(row.lastElementChild!.textContent).toBe('125')
  })

  it.each([['an available', 3, false], ['an unavailable', 0, true]])('disables checkout or not with %s product', async (_kind, stock, disabled) => {
    items = [line('line-1', 3), line('line-2', stock)]
    const { root, open } = await mountCart()
    await new Promise(resolve => setTimeout(resolve))
    await open()

    expect(root.querySelector<HTMLButtonElement>('.cart__footer button')!.disabled).toBe(disabled)
  })

  it.each([['an available', 3], ['an unavailable', 0]])('ignores a repeated Enter on the delete control of %s product', async (_kind, stock) => {
    items = [line('line-1', stock)]
    const { root, open } = await mountCart()
    await open()
    const control = root.querySelector('.cart-line button')!
    // A keydown that is not prevented activates the button.
    const press = (repeat: boolean) =>
      control.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat, bubbles: true, cancelable: true }))

    expect(press(false)).toBe(true)
    expect(press(true)).toBe(false)
  })
})

describe('Cart drawer focus after a removal', () => {
  const controlOf = (root: Element, index: number) =>
    root.querySelectorAll<HTMLButtonElement>('.cart__items button')[index]!
  const settle = () => new Promise(resolve => setTimeout(resolve))

  async function openWithThree() {
    // The middle product is unavailable: its control is the overlay.
    items = [line('a', 3, 'A'), line('b', 0, 'B'), line('c', 3, 'C')]
    const mounted = await mountCart()
    await settle()
    await mounted.open()
    return mounted
  }

  const remove = async (root: Element, index: number) => {
    const control = controlOf(root, index)
    control.focus()
    control.click()
    await settle()
  }

  it.each([
    ['first', 0, 'cart.unavailable, cart.delete B'],
    ['middle', 1, 'cart.delete C'],
    ['last', 2, 'cart.unavailable, cart.delete B'],
  ])('moves to a neighbour after removing the %s product', async (_position, index, label) => {
    const { root } = await openWithThree()

    await remove(root, index)

    expect(document.activeElement?.getAttribute('aria-label')).toBe(label)
  })

  it('moves to the drawer after removing the only product', async () => {
    const { root, open } = await mountCart()
    await settle()
    await open()

    await remove(root, 0)

    expect(document.activeElement?.id).toBe('sidebar-cart')
  })

  it('stays on the control when the removal fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    removeItem.mockRejectedValue(new Error('offline'))
    const { root } = await openWithThree()

    await remove(root, 0)

    expect(document.activeElement).toBe(controlOf(root, 0))
    expect(controlOf(root, 0).getAttribute('aria-label')).toBe('cart.delete A')
  })

  it('leaves focus where the user moved it meanwhile', async () => {
    const { root } = await openWithThree()
    const close = root.querySelector<HTMLButtonElement>('.cart__close')!

    controlOf(root, 0).focus()
    controlOf(root, 0).click()
    close.focus()
    await settle()

    expect(document.activeElement).toBe(close)
  })

  it('does not take focus back into a drawer closed meanwhile', async () => {
    const opener = document.body.appendChild(document.createElement('button'))
    opener.focus()
    const { root, escape } = await openWithThree()

    controlOf(root, 0).focus()
    controlOf(root, 0).click()
    await escape()
    await settle()

    expect(document.activeElement).toBe(opener)
  })
})

describe('Cart drawer states', () => {
  const settle = () => new Promise(resolve => setTimeout(resolve))

  async function openCart() {
    const mounted = await mountCart()
    await settle()
    await mounted.open()
    return mounted
  }

  const text = (root: Element, selector: string) => root.querySelector(selector)?.textContent?.trim()
  const rows = (root: Element) =>
    [...root.querySelectorAll('.cart__row')].map(row => [row.querySelector('dt')!.textContent, row.querySelector('dd')!.textContent])

  it.each([
    [155, 'cart.freeShippingLeft', 'cart.shipping_amount', '77.5%'],
    [225, 'cart.freeShipping', 'cart.shipping_free', '100%'],
  ])('tells where a %s $ cart stands on free shipping', async (amount, message, shipping, width) => {
    totals = { sub_total: amount }
    const { root } = await openCart()

    expect(text(root, '.cart__shipping-text')).toBe(message)
    expect(rows(root)).toContainEqual(['cart.shipping', shipping])
    expect(root.querySelector<HTMLElement>('.cart__progress-fill')!.style.width).toBe(width)
    expect(root.querySelector<HTMLButtonElement>('.cart__checkout')!.disabled).toBe(false)
  })

  it('shows a discount in its own row and on its line', async () => {
    items = [{ ...line('line-1'), quantity: 2, price_total: 90, discount_total: 10 }]
    totals = { sub_total: 90, discount_total: 10 }
    const { root } = await openCart()

    expect(rows(root)).toContainEqual(['cart.promo', '-10'])
    expect(rows(root)).toContainEqual(['cart.total', '80'])
    expect(text(root, '.cart-line__price s')).toBe('90')
    expect(root.querySelector('.cart-line__price')!.lastChild!.textContent!.trim()).toBe('80')
  })

  it('has no promotion row or struck price without a discount', async () => {
    totals = { sub_total: 45 }
    const { root } = await openCart()

    expect(rows(root).map(([label]) => label)).not.toContain('cart.promo')
    expect(root.querySelector('s')).toBeNull()
  })

  it('offers only the shop when empty', async () => {
    items = []
    const { root } = await openCart()

    expect(text(root, '.cart__empty-title')).toBe('cart.empty')
    expect(root.querySelector('.cart__shop')!.getAttribute('href')).toBe('/produits')
    expect(root.querySelector('.cart__shipping, .cart__footer')).toBeNull()
  })

  it('closes from the shop link of the empty cart when already in the shop', async () => {
    items = []
    const { root, cart, open } = await mountCart('/produits')
    await open()

    root.querySelector<HTMLAnchorElement>('.cart__shop')!.click()
    expect(cart.getCartOpened).toBe(false)
  })

  it('says why checkout is blocked by an unavailable line', async () => {
    items = [line('line-1', 0)]
    const { root } = await openCart()

    const checkout = root.querySelector('.cart__checkout')!

    expect(text(root, '.cart-line__unavailable')).toBe('cart.unavailable')
    expect(root.querySelector(`[id="${checkout.getAttribute('aria-describedby')}"]`)?.textContent).toBe('cart.unavailable_checkout')
  })

  it('promises no free shipping while an unavailable product blocks checkout', async () => {
    items = [line('line-1'), line('line-2', 0)]
    totals = { sub_total: 225 }
    const { root } = await openCart()

    expect(root.querySelector('.cart__shipping')).toBeNull()
    expect(rows(root)).toContainEqual(['cart.shipping', 'cart.shipping_amount'])
  })

  it.each([
    ['no product', undefined],
    ['no slug', { name: 'Ancien bijou', stock_level: 1 }],
  ])('blocks checkout until a line with %s is removed', async (_kind, product) => {
    items = [{ ...line('line-1'), product: product as ReturnType<typeof line>['product'] }, line('line-2')]
    totals = { sub_total: 225 }
    const { root } = await openCart()
    const checkout = () => root.querySelector<HTMLButtonElement>('.cart__checkout')!
    const gone = root.querySelector('.cart-line')!

    expect(gone.querySelector('a')).toBeNull()
    expect(gone.querySelector('.cart-line__name')!.textContent!.trim()).toBe('cart.removed_product')
    expect(checkout().disabled).toBe(true)
    expect(text(root, '.cart__blocked')).toBe('cart.unavailable_checkout')
    expect(root.querySelector('.cart__shipping')).toBeNull()
    expect(rows(root)).toContainEqual(['cart.shipping', 'cart.shipping_amount'])

    const remove = gone.querySelector<HTMLButtonElement>('.cart-line__remove')!
    expect(remove.getAttribute('aria-label')).toBe('cart.delete cart.removed_product')
    remove.click()
    await settle()

    expect(removeItem).toHaveBeenCalledWith('line-1')
    expect(checkout().disabled).toBe(false)
    expect(root.querySelector('.cart__blocked')).toBeNull()
    expect(root.querySelector('.cart__shipping')).not.toBeNull()
  })

  it('opens the checkout page in the same tab', async () => {
    totals = { checkout_url: 'https://checkout.invalid/1' } as unknown as Record<string, number>
    const openWindow = vi.spyOn(window, 'open').mockImplementation(() => null)
    const { root } = await openCart()

    root.querySelector<HTMLButtonElement>('.cart__checkout')!.click()

    expect(openWindow).toHaveBeenCalledWith('https://checkout.invalid/1', '_self')
  })

  it('closes on a press on the backdrop, not inside the panel or after a drag out of it', async () => {
    const { root, cart, dialog } = await openCart()
    const press = (down: Element, up: Element) => {
      down.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      up.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    }
    const panel = root.querySelector('.cart__panel')!

    press(panel, panel)
    press(panel, dialog())
    expect(cart.getCartOpened).toBe(true)

    press(dialog(), dialog())
    expect(cart.getCartOpened).toBe(false)
  })
})

describe('Cart drawer one-of-a-kind badge', () => {
  const settle = () => new Promise(resolve => setTimeout(resolve))
  // The preview route ignores the tag filter, so untagged products come back too
  const results = [{ id: 'product-a', tags: ['unique'] }, { id: 'product-b', tags: ['cuir'] }]

  async function openCart() {
    items = [line('a'), line('b')]
    const mounted = await mountCart()
    await settle()
    const open = async () => {
      await mounted.open()
      await settle()
    }
    const reopen = async () => {
      await mounted.escape()
      await open()
    }
    await open()
    const badges = () => [...mounted.root.querySelectorAll('.cart-line')].map(row => !!row.querySelector('.cart-line__badge'))
    return { reopen, badges }
  }

  it('marks only the tagged product, from one request', async () => {
    listProducts.mockResolvedValue({ results })
    const { badges, reopen } = await openCart()
    await reopen()

    expect(badges()).toEqual([true, false])
    expect(listProducts).toHaveBeenCalledTimes(1)
  })

  it('asks nothing while the open drawer has no line', async () => {
    items = []
    const { open } = await mountCart()
    await settle()
    await open()

    expect(listProducts).not.toHaveBeenCalled()
  })

  it('shows no badge after a failed request and asks again on the next opening', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    listProducts.mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ results })
    const { badges, reopen } = await openCart()

    expect(badges()).toEqual([false, false])
    expect(log).toHaveBeenCalled()

    await reopen()
    expect(badges()).toEqual([true, false])
  })
})

describe('Cart drawer message', () => {
  const settle = () => new Promise(resolve => setTimeout(resolve))
  // By class: the copy that takes a message over is not a live region
  const alerts = () => [...document.querySelectorAll('.alert')]

  it('is inside the drawer while it is open, and outside once it is closed, never twice', async () => {
    const layout = createApp(Notification)
    layout.config.globalProperties.$t = (key: string) => key
    const { dialog, cart, open, escape } = await mountCart()
    layout.mount(document.body.appendChild(document.createElement('div')))
    apps.push(layout)
    await settle()
    await open()

    cart.notifyError('cart.addFailed')
    await nextTick()
    expect(alerts()).toHaveLength(1)
    expect(dialog().contains(alerts()[0]!)).toBe(true)

    await escape()
    expect(alerts()).toHaveLength(1)
    expect(dialog().contains(alerts()[0]!)).toBe(false)
  })

  it('keeps the line and its button, disabled meanwhile, when a removal fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    let fail!: (error: Error) => void
    removeItem.mockImplementation(() => new Promise((_resolve, reject) => { fail = reject }))
    const { root, dialog, open } = await mountCart()
    await settle()
    await open()
    const button = root.querySelector<HTMLButtonElement>('.cart-line__remove')!

    button.click()
    await nextTick()
    expect(button.getAttribute('aria-disabled')).toBe('true')

    fail(new Error('offline'))
    await settle()
    expect(button.hasAttribute('aria-disabled')).toBe(false)
    expect(dialog().querySelector('[role="alert"]')!.textContent).toContain('cart.removeFailed')
  })
})
