<template>
  <CustomButton
      :aria-label="$t('cart.addToCart')"
      @click="addToCart"
      :text="cartStore.getCartUpdating && cartStore.getCartUpdatingId === product.id ? $t('cart.addToCartPending') : $t('cart.addToCart')"
      :disabled="isNonProduction || product.stock_status !== 'in_stock'"
      icon="fa-shopping-cart"
  />
</template>
<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import { focusClicked } from '~/utils/focus'
import type { Product } from '~/types/swell'

const props = defineProps<{
  product: Product
}>()

const cartStore = useCartStore()
const isNonProduction = useRuntimeConfig().public.swellPreview === true

async function addToCart(event: MouseEvent) {
  if (isNonProduction || props.product.stock_status !== 'in_stock') return
  focusClicked(event) // the cart drawer returns focus here

  await cartStore.addCartItem({
    product_id: props.product.id,
    quantity: 1,
    preview_only: props.product.preview_only === true
  })
}
</script>
