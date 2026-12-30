<template>
  <client-only>
    <dialog
      id="sidebar-cart"
      ref="drawer"
      class="cart"
      tabindex="-1"
      :aria-labelledby="titleId"
      @cancel="showRing = true"
      @close="onClose"
      @pointerdown="onPointerDown"
      @click.capture="onClick"
    >
      <div v-if="cartStore.getCartOpened" class="cart__panel">
        <div class="cart__header">
          <div class="cart__heading">
            <h2 :id="titleId" class="cart__title title-h2">{{ $t('cart.title') }}</h2>
            <span v-if="cartStore.getCartProductsCount" class="cart__count">{{ $t('cart.items', cartStore.getCartProductsCount) }}</span>
          </div>
          <button type="button" class="cart__close" :aria-label="$t('header.close')" @click="close">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>

        <!-- Not while blocked: the total includes products that have to be removed. -->
        <div v-if="items.length && !isCheckoutDisabled" class="cart__shipping">
          <p class="cart__shipping-text">
            <i class="fa-solid fa-truck cart__shipping-icon" aria-hidden="true"></i>
            <span>{{ totals.freeShipping.qualifies ? $t('cart.freeShipping') : $t('cart.freeShippingLeft', { amount: formatPrice(totals.freeShipping.amountLeft) }) }}</span>
          </p>
          <!-- Says nothing the text above does not. -->
          <div class="cart__progress" aria-hidden="true">
            <div class="cart__progress-fill" :style="{ width: `${totals.freeShipping.progress * 100}%` }"></div>
          </div>
        </div>

        <Notification in-cart />

        <div :class="['cart__body', { 'cart__body--empty': !items.length }]">
          <ul v-if="items.length" class="cart__items">
            <CartLine
              v-for="item in items"
              :key="item.id"
              :item="item"
              :unavailable="isUnavailable(item)"
              :unique="uniqueIds.has(item.product_id ?? item.product?.id ?? '')"
              :removing="removingId === item.id"
              @remove="removeItem(item, $event)"
              @open="onLinkClick"
            />
          </ul>
          <div v-else class="cart__empty">
            <svg class="cart__empty-icon" viewBox="0 0 32 40" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">
              <path d="M1.5 11.5h29l-2 27h-25zM9.5 11.5V8a6.5 6.5 0 0 1 13 0v3.5" />
            </svg>
            <h3 class="cart__empty-title">{{ $t('cart.empty') }}</h3>
            <p class="cart__empty-text">{{ $t('cart.empty_text') }}</p>
            <NuxtLink :to="shopPath" class="cart__shop" @click="onLinkClick($event, shopPath)">{{ $t('cart.empty_button') }}</NuxtLink>
          </div>
        </div>

        <div v-if="items.length" class="cart__footer">
          <dl class="cart__totals">
            <div class="cart__row">
              <dt>{{ $t('cart.subtotal') }}</dt>
              <dd class="cart__amount">{{ formatPrice(totals.subtotal) }}</dd>
            </div>
            <div v-if="totals.discount" class="cart__row">
              <dt>{{ $t('cart.promo') }}</dt>
              <dd class="cart__amount">-{{ formatPrice(totals.discount) }}</dd>
            </div>
            <div class="cart__row">
              <dt>{{ $t('cart.shipping') }}</dt>
              <dd v-if="totals.freeShipping.qualifies && !isCheckoutDisabled" class="cart__free">{{ $t('cart.shipping_free') }}</dd>
              <dd v-else class="cart__later">{{ $t('cart.shipping_amount') }}</dd>
            </div>
            <div class="cart__row">
              <dt class="cart__later">{{ $t('cart.taxes') }}</dt>
              <dd class="cart__later">{{ $t('cart.taxes_amount') }}</dd>
            </div>
            <div class="cart__row cart__row--total">
              <dt>{{ $t('cart.total') }}</dt>
              <dd class="cart__total">{{ formatPrice(totals.estimatedTotal) }}</dd>
            </div>
          </dl>
          <p v-if="isCheckoutDisabled" :id="blockedId" class="cart__blocked">{{ $t('cart.unavailable_checkout') }}</p>
          <button
            type="button"
            class="cart__checkout"
            :disabled="isCheckoutDisabled"
            :aria-describedby="isCheckoutDisabled ? blockedId : undefined"
            @click="checkout"
          >
            <i class="fa-solid fa-lock" aria-hidden="true"></i>
            {{ $t('cart.checkout') }}
          </button>
          <button type="button" class="cart__continue" @click="close">{{ $t('cart.continue') }}</button>
        </div>
      </div>
    </dialog>
  </client-only>
</template>

<script setup lang="ts">
import CartLine from '~/components/CartLine.vue'
import Notification from '~/components/Notification.vue'
import { useUniquePieces } from '~/composables/useUniquePieces'
import { useCartStore } from '~/stores/cart'
import { isDeletedProduct } from '~/utils/cartLine'
import { cartTotals } from '~/utils/cartTotals'
import { focusWithRing } from '~/utils/focus'
import type { CartItem } from '~/types/swell'

const cartStore = useCartStore()
const titleId = useId()
const blockedId = useId()
const drawer = ref<HTMLDialogElement>()
const formatPrice = usePriceFormat()
const localePath = useLocalePath()
const shopPath = computed(() => localePath('products'))
const route = useRoute()
const items = computed(() => cartStore.getCartProducts)
const totals = computed(() => cartTotals(cartStore.getCart))
const uniqueIds = useUniquePieces(() => cartStore.getCartOpened && items.value.length > 0)

// A line without a level is not known to be out of stock
const isUnavailable = (item: CartItem) => item.product?.stock_level != null && item.product.stock_level <= 0
const isCheckoutDisabled = computed(() => items.value.some(item => isDeletedProduct(item) || isUnavailable(item)))

function checkout() {
  const url = cartStore.getCart?.checkout_url
  if (url) window.open(url, '_self')
}

function onLinkClick(event: MouseEvent, path: string) {
  // The link prevents default for the clicks it handles itself (not with a modifier key).
  // The page already open changes no route, so the watcher below would not close the cart.
  if (event.defaultPrevented && path === route.path) close()
}

const removingId = ref<string>()

// After a removal the focused button is gone: move to the remove button now in its
// place, else the previous one, else the drawer.
async function removeItem(item: CartItem, event: MouseEvent) {
  // The store takes one request at a time
  if (cartStore.getCartUpdating) return
  const control = event.currentTarget as HTMLElement
  const removeControls = () => [...drawer.value?.querySelectorAll<HTMLElement>('.cart__items button') ?? []]
  const index = removeControls().indexOf(control)

  removingId.value = item.id
  await cartStore.removeCartItem(item)
  removingId.value = undefined
  await nextTick()

  // Failed, so the button stays; or the user has moved on.
  if (!cartStore.getCartOpened || items.value.some(other => other.id === item.id)) return
  const active = document.activeElement
  if (active && active !== document.body) return

  const controls = removeControls()
  const next = controls[Math.min(index, controls.length - 1)] ?? drawer.value
  if (next) focusWithRing(next, showRing)
}

function close() {
  cartStore.setCartOpened(false)
}

// Where focus goes back to on close, and whether it shows a ring (keyboard users only).
let opener: HTMLElement | undefined
let showRing = false
// Where the pointer went down: a drag that ends on the backdrop does not close the drawer.
let pressed: EventTarget | null = null

function onPointerDown(event: PointerEvent) {
  pressed = event.target
}

// The panel covers the dialog, so only its backdrop can be the target of a click.
function onClick(event: MouseEvent) {
  showRing = event.detail === 0
  if (event.target === drawer.value && pressed === drawer.value) close()
}

// The opener, or a header control when it can no longer take focus (removed, hidden,
// disabled, or never focused: WebKit on tap).
function returnFocus() {
  const candidates = [opener, ...document.querySelectorAll<HTMLElement>('.mobile-bar__cart, .header__cart')]
  for (const candidate of candidates) {
    if (!candidate?.isConnected || candidate === document.body) continue
    focusWithRing(candidate, showRing)
    if (document.activeElement === candidate) return
  }
}

// Also runs when the browser closes the dialog itself (Escape), so the store never stays opened.
function onClose() {
  // The event is queued: ignore it if the drawer has been reopened since.
  if (drawer.value?.open) return
  close()
  returnFocus()
}

// Sync: read the ring of the control in use before anything else reacts to the opening.
watch(() => cartStore.getCartOpened, (opened) => {
  if (opened) showRing = !!document.activeElement?.matches(':focus-visible')
}, { flush: 'sync' })

// Post: the drawer is rendered, and a menu that was open has handed focus back.
watch(() => cartStore.getCartOpened, (opened) => {
  if (!opened) return drawer.value?.close()
  opener = document.activeElement as HTMLElement // an HTML page: a control or <body>
  drawer.value?.showModal()
  // Focusing a control here would ring it after a tap in WebKit.
  drawer.value?.focus({ preventScroll: true })
}, { flush: 'post' })

watch(() => route.fullPath, close)

onMounted(() => {
  const { checkout } = route.query
  cartStore.initializeCart({ checkoutId: typeof checkout === 'string' ? checkout : undefined })
})
</script>
