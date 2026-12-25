import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCartStore } from '~/stores/cart'

const swell = {
  cart: { addItem: vi.fn(), removeItem: vi.fn(), get: vi.fn(), recover: vi.fn() },
}

const line = { id: 'line-1', product_id: 'published-1', price: 45, quantity: 1 }
const failure = (text: string) => ({ show: true, type: 'danger', dismissible: true, text })

describe('useCartStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    vi.stubGlobal('useNuxtApp', () => ({ $swell: swell }))
  })

  it('initial state has no cart', () => {
    const store = useCartStore()
    expect(store.cart).toBeNull()
  })

  it('setCart updates cart state', () => {
    const store = useCartStore()
    const fakeCart = { items: [], item_quantity: 0 }
    store.setCart(fakeCart)
    expect(store.cart).toEqual(fakeCart)
  })

  it('setCartOpened controls drawer visibility', () => {
    const store = useCartStore()
    store.setCartOpened(true)
    expect(store.isOpened).toBe(true)
  })

  it('getCartProductsCount returns 0 when cart is null', () => {
    const store = useCartStore()
    expect(store.getCartProductsCount).toBe(0)
  })

  it('getCartProductsCount reads item_quantity from cart', () => {
    const store = useCartStore()
    store.setCart({ items: [], item_quantity: 3 })
    expect(store.getCartProductsCount).toBe(3)
  })

  it('rejects a preview-only cart item before touching Swell', async () => {
    const store = useCartStore()

    await store.addCartItem({ product_id: 'draft-1', preview_only: true })

    expect(swell.cart.addItem).not.toHaveBeenCalled()
    expect(store.notification).toMatchObject({ show: true, text: 'cart.unavailable' })
  })

  it('omits preview-only metadata from the Swell cart payload', async () => {
    swell.cart.addItem.mockResolvedValue({ items: [], item_quantity: 1 })
    const store = useCartStore()

    await store.addCartItem({ product_id: 'published-1', quantity: 1, preview_only: false })

    expect(swell.cart.addItem.mock.calls).toStrictEqual([[{ product_id: 'published-1', quantity: 1 }]])
    expect(store.cart).toEqual({ items: [], item_quantity: 1 })
    expect(store.isOpened).toBe(true)
    expect(store.isUpdating).toBe(false)
  })

  it('refuses a product already in the cart', async () => {
    const store = useCartStore()
    store.setCart({ items: [line] })

    await store.addCartItem({ product_id: 'published-1', quantity: 1 })

    expect(swell.cart.addItem).not.toHaveBeenCalled()
    expect(store.notification).toEqual({ show: true, type: 'danger', dismissible: true, text: 'cart.already' })
    expect(store.isOpened).toBe(false)
  })

  it('keeps the cart and stays closed when Swell answers with errors', async () => {
    const errors = { items: { message: 'out of stock' } }
    swell.cart.addItem.mockResolvedValue({ errors })
    const store = useCartStore()
    store.setCart({ items: [line] })

    await store.addCartItem({ product_id: 'published-2', quantity: 1 })

    expect(store.error).toEqual(errors)
    expect(store.cart).toEqual({ items: [line] })
    expect(store.isOpened).toBe(false)
    expect(store.isUpdating).toBe(false)
    expect(store.notification).toEqual(failure('cart.addFailed'))
  })

  it('releases the updating state when the call to Swell rejects', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    swell.cart.addItem.mockRejectedValue(new Error('offline'))
    const store = useCartStore()

    await store.addCartItem({ product_id: 'published-1', quantity: 1 })

    expect(store.isUpdating).toBe(false)
    expect(store.cart).toBeNull()
    expect(store.isOpened).toBe(false)
    expect(store.notification).toEqual(failure('cart.addFailed'))
  })

  it('keeps the cart and says so when Swell refuses a removal', async () => {
    swell.cart.removeItem.mockResolvedValue({ errors: { items: { message: 'locked' } } })
    const store = useCartStore()
    store.setCart({ items: [line], item_quantity: 1 })

    await store.removeCartItem(line)

    expect(store.cart).toEqual({ items: [line], item_quantity: 1 })
    expect(store.notification).toEqual(failure('cart.removeFailed'))
    expect(store.isUpdating).toBe(false)
  })

  it.each(['addCartItem', 'removeCartItem'] as const)('clears the previous message on a new %s', async (action) => {
    swell.cart.addItem.mockResolvedValue({ items: [] })
    swell.cart.removeItem.mockResolvedValue({ items: [] })
    const store = useCartStore()
    store.notifyError('cart.addFailed')

    await store[action]({ id: 'line-1', product_id: 'published-1' })

    expect(store.notification).toBeNull()
  })

  it.each([
    ['load', undefined, swell.cart.get],
    ['recovery', 'checkout-1', swell.cart.recover],
  ])('only logs a refused %s, keeping the cart', async (_name, checkoutId, request) => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    request.mockResolvedValue({ errors: { id: 'unknown' } })
    const store = useCartStore()
    store.setCart({ items: [line] })

    await store.initializeCart({ checkoutId })

    expect(store.cart).toEqual({ items: [line] })
    expect(store.notification).toEqual({})
    expect(log).toHaveBeenCalled()
  })

  it('ignores a second add while one is in progress', async () => {
    let answer!: (cart: object) => void
    swell.cart.addItem.mockReturnValue(new Promise(resolve => { answer = resolve }))
    const store = useCartStore()

    const first = store.addCartItem({ product_id: 'published-1', quantity: 1 })
    await store.addCartItem({ product_id: 'published-2', quantity: 1 })

    expect(swell.cart.addItem).toHaveBeenCalledTimes(1)
    expect(store.getCartUpdating).toBe(true)
    expect(store.getCartUpdatingId).toBe('published-1')
    answer({ items: [line] })
    await first
    expect(store.getCartUpdating).toBe(false)
  })

  it('removes a line by its id and keeps the returned cart', async () => {
    swell.cart.removeItem.mockResolvedValue({ items: [], item_quantity: 0 })
    const store = useCartStore()
    store.setCart({ items: [line], item_quantity: 1 })

    await store.removeCartItem(line)

    expect(swell.cart.removeItem.mock.calls).toEqual([['line-1']])
    expect(store.cart).toEqual({ items: [], item_quantity: 0 })
    expect(store.isUpdating).toBe(false)
  })

  it('keeps the cart and releases the updating state when a removal fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    swell.cart.removeItem.mockRejectedValue(new Error('offline'))
    const store = useCartStore()
    store.setCart({ items: [line], item_quantity: 1 })

    await store.removeCartItem(line)

    expect(store.cart).toEqual({ items: [line], item_quantity: 1 })
    expect(store.isUpdating).toBe(false)
    expect(store.notification).toEqual(failure('cart.removeFailed'))
  })

  it.each([
    ['cart.removeFailed', null],
    ['cart.addFailed', failure('cart.addFailed')],
  ])('keeps the %s message as expected when the drawer closes', (text, after) => {
    const store = useCartStore()
    store.setCartOpened(true)
    store.notifyError(text)

    store.setCartOpened(false)

    expect(store.notification).toEqual(after)
  })

  it('recovers the cart of a checkout id', async () => {
    swell.cart.recover.mockResolvedValue({ items: [line] })
    const store = useCartStore()

    await store.initializeCart({ checkoutId: 'checkout-1' })

    expect(swell.cart.recover.mock.calls).toEqual([['checkout-1']])
    expect(swell.cart.get).not.toHaveBeenCalled()
    expect(store.cart).toEqual({ items: [line] })
  })

  it('reads the current cart without a checkout id', async () => {
    swell.cart.get.mockResolvedValue({ items: [line] })
    const store = useCartStore()

    await store.initializeCart()

    expect(swell.cart.get).toHaveBeenCalledTimes(1)
    expect(swell.cart.recover).not.toHaveBeenCalled()
    expect(store.cart).toEqual({ items: [line] })
  })
})
