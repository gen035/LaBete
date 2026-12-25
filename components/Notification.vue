<template>
  <div ref="root" :class="['notification', { 'notification--in-cart': inCart }]" @focusin="onFocusin">
    <!-- Keyed: a new message after a silent one is inserted as a new alert, which gets announced. -->
    <div v-if="show" :key="String(isCarried)" :class="`alert alert-${type} alert-dismissible fade show`" :role="isCarried ? undefined : 'alert'">
      {{$t(`${text}`)}}
      <!-- A pointer must leave focus where it is, in the cart drawer for one. -->
      <button v-if="dismissible" type="button" class="btn-close" @mousedown.prevent @click="clear" :aria-label="$t('header.close')"></button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import { useCartStore, type CartNotification } from '~/stores/cart'
import { focusWithRing } from '~/utils/focus'

// The open cart drawer is a modal dialog, which hides the rest of the page: it renders its
// own copy, and only one of the two shows the message.
const props = defineProps<{ inCart?: boolean }>()

const cartStore = useCartStore()
// The store starts with `{}` and `clear` sets `null`, so every read allows for both.
const notification = computed<CartNotification | null>(() => cartStore.getNotification)

const show = computed(() => notification.value?.show && cartStore.getCartOpened === !!props.inCart)
const type = computed(() => notification.value?.type || 'success')
const dismissible = computed(() => notification.value?.dismissible)
const text = computed(() => notification.value?.text)

// The message that was already there when the drawer opened or closed. The copy that takes it
// over is not a live region, so that it is announced once. The drawer's copy is mounted as the
// drawer opens.
const carried = shallowRef(props.inCart ? notification.value : null)
watch(() => cartStore.getCartOpened, () => { carried.value = notification.value }, { flush: 'sync' })
const isCarried = computed(() => carried.value === notification.value)

const root = ref<HTMLElement>()

// On a short screen the drawer scrolls as a whole, and a message can appear out of view.
watch(notification, async () => {
  if (!props.inCart || !show.value) return
  await nextTick() // rendered, in a dialog that is open
  root.value?.querySelector('.alert')?.scrollIntoView({ block: 'nearest' })
}, { immediate: true })

// Where focus was before it came to the message
let cameFrom: HTMLElement | undefined

function onFocusin(event: FocusEvent) {
  const from = event.relatedTarget
  if (from instanceof HTMLElement && !root.value?.contains(from)) cameFrom = from
}

// The close button goes with the message: a focus on it moves back, to the drawer or the
// header cart button when the earlier control can no longer take it.
function clear(event: MouseEvent) {
  const hadFocus = root.value?.contains(document.activeElement)
  const previous = cameFrom
  cameFrom = undefined // the next message has its own
  cartStore.setNotification(null)
  if (!hadFocus) return

  const candidates = [previous, ...document.querySelectorAll<HTMLElement>('#sidebar-cart, .mobile-bar__cart, .header__cart')]
  for (const candidate of candidates) {
    if (!candidate?.isConnected) continue
    focusWithRing(candidate, event.detail === 0)
    if (document.activeElement === candidate) return
  }
}
</script>
