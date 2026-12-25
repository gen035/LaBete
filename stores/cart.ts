import { defineStore } from 'pinia'
import type { Cart, CartAnswer, CartItem } from '~/types/swell'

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
    setCartOpened(v: boolean) {
      this.isOpened = v
      // A failed removal is about the drawer's content, so it goes with the drawer
      if (!v && this.notification?.text === 'cart.removeFailed') this.notification = null
    },
    setCartUpdating(v: boolean)                 { this.isUpdating = v },
    setCartUpdatingId(id: string | null)        { this.isUpdatingId = id },
    setNotification(n: CartNotification | null) { this.notification = n },
    notifyError(text: string)                   { this.setNotification({ show: true, type: 'danger', dismissible: true, text }) },

    async addCartItem(item: CartAddition) {
      if (item.preview_only === true) {
        this.notifyError('cart.unavailable')
        return
      }

      const { $swell } = useNuxtApp()
      if (this.isUpdating) return
      if (this.cart?.items?.some(ci => ci.product_id === item.product_id)) {
        this.notifyError('cart.already')
        return
      }

      this.setNotification(null)
      this.setCartUpdating(true)
      this.setCartUpdatingId(item.product_id ?? null)

      try {
        const { preview_only: _previewOnly, ...cartItem } = item
        // swell-js types omit `errors` and leave a cart line's `id`, `price` and `quantity` optional
        const answer = await $swell.cart.addItem(cartItem) as CartAnswer | null
        if (!answer || answer.errors) {
          this.setCartError(answer?.errors ?? null)
          this.notifyError('cart.addFailed')
        } else {
          this.setCart(answer)
          this.setCartOpened(true)
        }
      } catch (err) {
        console.error('addCartItem error', err)
        this.notifyError('cart.addFailed')
      }

      this.setCartUpdating(false)
    },

    async removeCartItem(item: Pick<CartItem, 'id'>) {
      const { $swell } = useNuxtApp()
      if (this.isUpdating) return
      this.setNotification(null)
      this.setCartUpdating(true)
      try {
        // swell-js types omit `errors` and leave a cart line's `id`, `price` and `quantity` optional
        const answer = await $swell.cart.removeItem(item.id) as CartAnswer | null
        if (answer?.errors) {
          this.setCartError(answer.errors)
          this.notifyError('cart.removeFailed')
        } else {
          this.setCart(answer)
        }
      } catch (err) {
        console.error('removeCartItem error', err)
        this.notifyError('cart.removeFailed')
      }
      this.setCartUpdating(false)
    },

    async initializeCart({ checkoutId }: { checkoutId?: string } = {}) {
      const { $swell } = useNuxtApp()
      try {
        // swell-js types omit `errors` and leave a cart line's `id`, `price` and `quantity` optional
        const answer = (checkoutId
          ? await $swell.cart.recover(checkoutId)
          : await $swell.cart.get()) as CartAnswer | null
        // Only logged: this runs on page load, without any action by the shopper
        if (answer?.errors) {
          console.error('initializeCart error', answer.errors)
          this.setCartError(answer.errors)
        } else {
          this.setCart(answer)
        }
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
