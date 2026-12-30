import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick, type App } from 'vue'
import Notification from '~/components/Notification.vue'
import { useCartStore } from '~/stores/cart'

const apps: App[] = []

beforeEach(() => setActivePinia(createPinia()))

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

// The layout's message by default; the drawer renders its own copy while it is open.
async function mountMessage(open: boolean, inCart = open) {
  const app = createApp(Notification, { inCart })
  app.config.globalProperties.$t = (key: string) => key
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  apps.push(app)
  const cart = useCartStore()
  cart.setCartOpened(open)
  cart.notifyError('cart.addFailed')
  await nextTick()
  return { cart, root, close: root.querySelector<HTMLButtonElement>('.btn-close')! }
}

const control = (attributes: Record<string, string>) => {
  const button = document.body.appendChild(document.createElement('button'))
  for (const [name, value] of Object.entries(attributes)) button.setAttribute(name, value)
  return button
}

describe('Notification', () => {
  it('labels its close button in the page language', async () => {
    const { close } = await mountMessage(false)
    expect(close.getAttribute('aria-label')).toBe('header.close')
  })

  it.each([true, false])('is rendered by the drawer only while the drawer is open (%s)', async (open) => {
    const inDrawer = await mountMessage(open, true)
    const outside = await mountMessage(open, false)

    expect(!!inDrawer.root.querySelector('[role="alert"]')).toBe(open)
    expect(!!outside.root.querySelector('[role="alert"]')).toBe(!open)
  })

  it('announces a message once, however the drawer takes it over, and every new one', async () => {
    const { cart, root: page } = await mountMessage(false)
    const announced = (root: Element) => root.querySelector('.alert')!.getAttribute('role') === 'alert'
    expect(announced(page)).toBe(true)

    // The drawer mounts its copy as it opens
    cart.setCartOpened(true)
    const drawer = createApp(Notification, { inCart: true })
    drawer.config.globalProperties.$t = (key: string) => key
    const inside = document.body.appendChild(document.createElement('div'))
    drawer.mount(inside)
    apps.push(drawer)
    await nextTick()
    expect(announced(inside)).toBe(false)

    cart.notifyError('cart.removeFailed')
    await nextTick()
    expect(announced(inside)).toBe(true)

    cart.notifyError('cart.addFailed')
    await nextTick()
    cart.setCartOpened(false)
    await nextTick()
    expect(announced(page)).toBe(false)

    cart.notifyError('cart.addFailed')
    await nextTick()
    expect(announced(page)).toBe(true)
  })

  it('announces a repeated message again, and keeps focus on its close button', async () => {
    const { cart, root, close } = await mountMessage(false)
    const first = root.querySelector('[role="alert"]')
    close.focus()

    cart.notifyError('cart.addFailed')
    await nextTick()
    await nextTick()

    const second = root.querySelector('[role="alert"]')
    expect(second).not.toBeNull()
    expect(second).not.toBe(first)
    expect(document.activeElement).toBe(second!.querySelector('.btn-close'))
  })

  it('closes without closing the drawer, and gives focus back where it came from', async () => {
    const { cart, root, close } = await mountMessage(true)
    const remove = control({ class: 'cart__item-delete' })
    remove.focus()
    close.focus()

    close.click()
    await nextTick()

    expect(root.querySelector('.alert')).toBeNull()
    expect(cart.getCartOpened).toBe(true)
    expect(document.activeElement).toBe(remove)
  })

  it('moves focus to the drawer when the earlier control is gone', async () => {
    const drawer = control({ id: 'sidebar-cart' })
    const { close } = await mountMessage(true)
    const gone = control({})
    gone.focus()
    close.focus()
    gone.remove()

    close.click()

    expect(document.activeElement).toBe(drawer)
  })

  it('leaves focus alone on a pointer press', async () => {
    const { close } = await mountMessage(true)
    const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true })

    close.dispatchEvent(press)

    expect(press.defaultPrevented).toBe(true)
  })
})
