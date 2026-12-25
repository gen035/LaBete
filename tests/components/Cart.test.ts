import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, h, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, type App } from 'vue'
import { createMemoryHistory, createRouter, RouterLink, useRoute } from 'vue-router'
import Cart from '~/components/Cart.vue'
import { useCartStore } from '~/stores/cart'
import { useMainStore } from '~/stores/main'

const apps: App[] = []
let now: number
const line = (id: string, stock = 3, name = 'Bijou de test') => ({
  id,
  quantity: 1,
  price: 45,
  product: { name, slug: 'bague', stock_level: stock, images: [{ file: { url: '/x.jpg' } }] },
})
let items: ReturnType<typeof line>[]
let totals: Record<string, number>
const removeItem = vi.fn()

beforeEach(() => {
  now = 1e12
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  setActivePinia(createPinia())
  items = [line('line-1')]
  totals = {}
  removeItem.mockReset().mockImplementation(async (id: string) => ({ items: items = items.filter(item => item.id !== id) }))
  const globals = { computed, ref, watch, nextTick, onMounted, onBeforeUnmount, useId, useRoute, useMainStore }
  for (const [name, value] of Object.entries(globals)) vi.stubGlobal(name, value)
  vi.stubGlobal('useI18n', () => ({ t: (key: string) => key }))
  vi.stubGlobal('useLocalePath', () => (to: { params: { slug: string } }) => `/produits/produit/${to.params.slug}`)
  vi.stubGlobal('usePriceFormat', () => String)
  vi.stubGlobal('useNuxtApp', () => ({ $swell: { cart: { get: async () => ({ items, ...totals }), removeItem } } }))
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
  app.component('CustomButton', (_props, { attrs }) => h('button', { disabled: attrs.disabled }))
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
  const escape = async () => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
  }
  return { app, root, router, cart, open, escape }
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

  it('leaves Escape to the menu when the menu is open over it', async () => {
    const { cart, open, escape } = await mountCart()
    await open()
    useMainStore().setNavOpened(true)

    await escape()

    expect(cart.getCartOpened).toBe(true)
  })

  it('does nothing on Escape when it is closed', async () => {
    const { cart, escape } = await mountCart()
    const setCartOpened = vi.spyOn(cart, 'setCartOpened')

    await escape()

    expect(setCartOpened).not.toHaveBeenCalled()
  })

  it('stops listening for Escape once unmounted', async () => {
    const { app, cart, escape } = await mountCart()
    apps.splice(apps.indexOf(app), 1)
    app.unmount()
    cart.setCartOpened(true)

    await escape()

    expect(cart.getCartOpened).toBe(true)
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

    root.querySelector<HTMLElement>('.cart__item-link')!.click()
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

    expect(root.querySelector('.cart__unavailable')).toBeNull()
    expect(root.querySelector('.cart__item-link')).not.toBeNull()
  })

  it('links a product under its full name', async () => {
    items = [line('line-1', 3, 'Boucles d’oreilles en cuir perforé')]
    const { root, open } = await mountCart()
    await open()

    const link = root.querySelector('.cart__item a')!

    expect(link.getAttribute('href')).toBe('/produits/produit/bague')
    expect(link.getAttribute('aria-label')).toBe('Boucles d’oreilles en cuir perforé')
    expect(root.querySelector('button.cart__item-delete')!.getAttribute('aria-label'))
      .toBe('cart.delete Boucles d’oreilles en cuir perforé')
  })

  it('leaves a modified click on the open product to the browser', async () => {
    const { root, cart, open } = await mountCart('/produits/produit/bague')
    await open()
    // happy-dom would follow the link itself
    root.addEventListener('click', event => event.preventDefault())

    root.querySelector('.cart__item-link')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }))

    expect(cart.getCartOpened).toBe(true)
  })

  it('offers only removal for an unavailable product', async () => {
    items = [line('line-1', 0)]
    const { root, open } = await mountCart()
    await open()

    const controls = root.querySelectorAll('.cart__item a, .cart__item button, .cart__item [tabindex]')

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

    const row = [...root.querySelectorAll('.cart__footer .row')]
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
    const control = root.querySelector('.cart__item button')!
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
