import { defineStore } from 'pinia'
import type { Cart, CartItem } from '~/types/swell'

export type CartNotification = {
  show?: boolean
  type?: 'success' | 'danger'
  dismissible?: boolean
  text?: string
}

/** What is added to the cart. `preview_only` marks a draft and is never sent to Swell. */
export type CartAddition = {
  product_id?: string
  quantity?: number
  preview_only?: boolean
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    cart:         null as Cart | null,
    error:        null as unknown,
    isUpdating:   false,
    isUpdatingId: null as string | null,
    isOpened:     false,
    notification: {} as CartNotification | null,
  }),

  actions: {
    setCart(cart: Cart | null)                  { this.cart = cart },
    setCartError(error: unknown)                { this.error = error },
    setCartOpened(v: boolean)                   { this.isOpened = v },
    setCartUpdating(v: boolean)                 { this.isUpdating = v },
    setCartUpdatingId(id: string | null)        { this.isUpdatingId = id },
    setNotification(n: CartNotification | null) { this.notification = n },

    async addCartItem(item: CartAddition) {
      if (item.preview_only === true) {
        this.setNotification({ show: true, type: 'danger', dismissible: true, text: 'cart.unavailable' })
        return
      }

      const { $swell } = useNuxtApp()
      if (this.isUpdating) return
      if (this.cart?.items?.some(ci => ci.product_id === item.product_id)) {
        this.setNotification({ show: true, type: 'danger', dismissible: true, text: 'cart.already' })
        return
      }

      this.setCartUpdating(true)
      this.setCartUpdatingId(item.product_id ?? null)

      try {
        const { preview_only: _previewOnly, ...cartItem } = item
        // swell-js types omit `errors`, answered for a refused addition, and leave a line's `id` optional
        const cart = await $swell.cart.addItem(cartItem) as Cart & { errors?: unknown }
        if (cart.errors) {
          this.setCartError(cart.errors)
        } else {
          this.setCart(cart)
          this.setCartOpened(true)
        }
      } catch (err) {
        console.error('addCartItem error', err)
      }

      this.setCartUpdating(false)
    },

    async removeCartItem(item: Pick<CartItem, 'id'>) {
      const { $swell } = useNuxtApp()
      if (this.isUpdating) return
      this.setCartUpdating(true)
      try {
        // swell-js types leave a cart line's `id`, `price` and `quantity` optional
        const cart = await $swell.cart.removeItem(item.id) as Cart
        this.setCart(cart)
      } catch (err) {
        console.error(err)
      }
      this.setCartUpdating(false)
    },

    async initializeCart({ checkoutId }: { checkoutId?: string } = {}) {
      const { $swell } = useNuxtApp()
      try {
        // swell-js types leave a cart line's `id`, `price` and `quantity` optional
        const cart = (checkoutId
          ? await $swell.cart.recover(checkoutId)
          : await $swell.cart.get()) as Cart | null
        this.setCart(cart)
      } catch (err) {
        console.error('initializeCart error', err)
      }
    },
  },

  getters: {
    getCart:              (state) => state.cart,
    getCartOpened:        (state) => state.isOpened,
    getCartProducts:      (state) => state.cart?.items ?? [],
    getCartProductsCount: (state) => state.cart?.item_quantity ?? 0,
    getCartUpdating:      (state) => state.isUpdating,
    getCartUpdatingId:    (state) => state.isUpdatingId,
    getNotification:      (state) => state.notification,
  },
})
