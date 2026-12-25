import { defineStore } from 'pinia'

declare function useNuxtApp(): any

export const useCartStore = defineStore('cart', {
  state: () => ({
    cart:         null  as any,
    error:        null  as any,
    isUpdating:   false,
    isUpdatingId: null  as string | null,
    isOpened:     false,
    notification: {}    as any,
  }),

  actions: {
    setCart(cart: any)              { this.cart = cart },
    setCartError(error: any)        { this.error = error },
    setCartOpened(v: boolean)       { this.isOpened = v },
    setCartUpdating(v: boolean)     { this.isUpdating = v },
    setCartUpdatingId(id: any)      { this.isUpdatingId = id },
    setNotification(n: any)         { this.notification = n },

    async addCartItem(item: any) {
      if (item?.preview_only === true) {
        this.setNotification({ show: true, type: 'danger', dismissible: true, text: 'cart.unavailable' })
        return
      }

      const { $swell } = useNuxtApp()
      if (this.isUpdating) return
      if (this.cart?.items?.some((ci: any) => ci.product_id === item.product_id)) {
        this.setNotification({ show: true, type: 'danger', dismissible: true, text: 'cart.already' })
        return
      }

      this.setCartUpdating(true)
      this.setCartUpdatingId(item?.product_id)

      try {
        const { preview_only: _previewOnly, ...cartItem } = item
        const cart = await $swell.cart.addItem(cartItem)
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

    async removeCartItem(item: any) {
      const { $swell } = useNuxtApp()
      if (this.isUpdating) return
      this.setCartUpdating(true)
      try {
        const cart = await $swell.cart.removeItem(item.id)
        this.setCart(cart)
      } catch (err) {
        console.error(err)
      }
      this.setCartUpdating(false)
    },

    async initializeCart({ checkoutId }: { checkoutId?: string } = {}) {
      const { $swell } = useNuxtApp()
      try {
        const cart = checkoutId
          ? await $swell.cart.recover(checkoutId)
          : await $swell.cart.get()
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
