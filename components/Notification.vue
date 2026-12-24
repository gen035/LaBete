<template>
  <div class="notification">
    <div v-if="show" :class="`alert alert-${type} alert-dismissible fade show`" role="alert">
      {{$t(`${text}`)}}
      <button v-if="dismissible" type="button" class="btn-close" @click="clear" aria-label="Close"></button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { useCartStore } from '~/stores/cart'

// The store starts with `{}` and `clear` sets `null`, so every read allows for both.
type CartNotification = {
  show?: boolean
  type?: 'success' | 'danger'
  dismissible?: boolean
  text?: string
}

const cartStore = useCartStore()
const notification = computed<CartNotification | null>(() => cartStore.getNotification)

const show = computed(() => notification.value?.show)
const type = computed(() => notification.value?.type || 'success')
const dismissible = computed(() => notification.value?.dismissible)
const text = computed(() => notification.value?.text)

const clear = () => {
  cartStore.setNotification(null)
}
</script>
