<template>
  <CustomButton
      :aria-label="$t('cart.addToCart')"
      @click="addToCart"
      :text="cartStore.getCartUpdating && cartStore.getCartUpdatingId === product.id ? $t('cart.addToCartPending') : $t('cart.addToCart')"
      :disabled="isNonProduction || product.stock_status !== 'in_stock'"
      icon="fa-shopping-cart"
  />
</template>
<script>
import { useCartStore } from '~/stores/cart'
import { focusClicked } from '~/utils/focus'
export default {
  props: {
    product: {
      type: Object,
      required: true,
      default: () => ({})
    }
  },
  setup() {
    const cartStore = useCartStore()
    const config = useRuntimeConfig()
    return {
      cartStore,
      isNonProduction: config.public.swellPreview === true
    }
  },
  methods: {
    async addToCart(event) {
      if (this.isNonProduction || this.product.stock_status !== 'in_stock') return
      focusClicked(event) // the cart drawer returns focus here

      await this.cartStore.addCartItem({
        product_id: this.product.id,
        quantity: 1,
        preview_only: this.product.preview_only === true
      })
    }
  }
}
</script>
