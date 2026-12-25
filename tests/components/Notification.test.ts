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

async function mountMessage(open: boolean) {
  const app = createApp(Notification)
  app.config.globalProperties.$t = (key: string) => key
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  apps.push(app)
  const cart = useCartStore()
  cart.setCartOpened(open)
  cart.notifyError('cart.addFailed')
  await nextTick()
  return { cart, root, message: root.querySelector('.notification')!, close: root.querySelector<HTMLButtonElement>('.btn-close')! }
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

  it.each([true, false])('stacks over the cart only while the drawer is open (%s)', async (open) => {
    const { message } = await mountMessage(open)
    expect(message.classList.contains('is-over-cart')).toBe(open)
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
