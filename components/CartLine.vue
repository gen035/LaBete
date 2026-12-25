<template>
  <li :class="['cart-line', { 'is-unavailable': unavailable }]">
    <img class="cart-line__photo" :src="photo" alt="" width="96" height="96">
    <div class="cart-line__body">
      <div class="cart-line__head">
        <h3 class="cart-line__name">
          <!-- Stretched over the line, so the photo opens the product too. -->
          <NuxtLink v-if="exists && !unavailable" :to="path" class="cart-line__link" @click="$emit('open', $event, path)">{{ name }}</NuxtLink>
          <template v-else>{{ name }}</template>
        </h3>
        <p class="price cart-line__price">
          <s v-if="item.discount_total" class="price__original">{{ formatPrice(lineTotal) }}</s>
          {{ formatPrice(lineTotal - (item.discount_total ?? 0)) }}
        </p>
      </div>
      <p class="cart-line__detail">{{ $t('cart.origin') }}</p>
      <p v-if="item.quantity > 1" class="cart-line__detail">{{ $t('cart.qty', { count: item.quantity }) }}</p>
      <div class="cart-line__foot">
        <p v-if="unavailable" class="cart-line__unavailable">{{ $t('cart.unavailable') }}</p>
        <p v-else-if="unique" class="cart-line__badge">{{ $t('cart.unique') }}</p>
        <!-- Not `disabled` while removing: the button would lose focus, which a failed removal keeps. -->
        <button
          type="button"
          class="cart-line__remove"
          :aria-label="unavailable ? `${$t('cart.unavailable')}, ${removeLabel}` : removeLabel"
          :aria-disabled="removing || undefined"
          @keydown.enter="ignoreRepeat"
          @click="$emit('remove', $event)"
        >
          <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
          <span class="cart-line__remove-text">{{ $t('cart.delete') }}</span>
        </button>
      </div>
    </div>
  </li>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { withSwellImageWidth } from '~/utils/swellImage'
import type { CartItem } from '~/types/swell'

const props = defineProps<{
  item: CartItem
  unavailable: boolean
  unique: boolean
  removing: boolean
}>()

defineEmits<{
  remove: [event: MouseEvent]
  open: [event: MouseEvent, path: string]
}>()

const { t } = useI18n()
const localePath = useLocalePath()
const formatPrice = usePriceFormat()

// A product deleted from the shop leaves its line behind, with no page to link to
const exists = computed(() => !!props.item.product?.slug)
const name = computed(() => (exists.value && props.item.product?.name) || t('cart.removed_product'))
const path = computed(() => localePath({ name: 'products-product-slug', params: { slug: props.item.product?.slug } }))
// Twice the displayed width, for dense screens
const photo = computed(() => withSwellImageWidth(props.item.product?.images?.[0]?.file?.url, 200) ?? '/product_placeholder.jpg')
const removeLabel = computed(() => `${t('cart.delete')} ${name.value}`)
// Before the discount
const lineTotal = computed(() => props.item.price_total ?? props.item.price * props.item.quantity)

// Focus moves to the next remove button after a removal, where a held Enter would go on
// removing: one press removes one product.
function ignoreRepeat(event: KeyboardEvent) {
  if (event.repeat) event.preventDefault()
}
</script>
