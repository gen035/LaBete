import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, h, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, type App } from 'vue'
import { createMemoryHistory, createRouter, useRoute, useRouter } from 'vue-router'
import Cart from '~/components/Cart.vue'
import { useCartStore } from '~/stores/cart'
import { useMainStore } from '~/stores/main'

const apps: App[] = []
let now: number
const item = {
  id: 'line-1',
  quantity: 1,
  price: 45,
  product: { name: 'Bijou de test', slug: 'bague', stock_level: 3, images: [{ file: { url: '/x.jpg' } }] },
}

beforeEach(() => {
  now = 1e12
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  setActivePinia(createPinia())
  const globals = { computed, ref, watch, onMounted, onBeforeUnmount, useId, useRoute, useRouter, useMainStore }
  for (const [name, value] of Object.entries(globals)) vi.stubGlobal(name, value)
  vi.stubGlobal('useI18n', () => ({ locale: ref('fr') }))
  vi.stubGlobal('usePriceFormat', () => String)
  vi.stubGlobal('useNuxtApp', () => ({ $swell: { cart: { get: async () => ({ items: [item] }) } } }))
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
  app.component('CustomButton', () => h('button'))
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

    root.querySelector<HTMLElement>('.cart__item')!.click()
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
})
