<template>
  <client-only>
    <template v-if="cartStore.getCartOpened">
      <div
        ref="drawer"
        class="offcanvas offcanvas-end show cart"
        tabindex="-1"
        id="sidebar-cart"
        role="dialog"
        :aria-labelledby="titleId"
        style="visibility: visible"
        @click.capture="onClick"
      >
        <div class="cart__header">
          <h2 :id="titleId" class="cart__title title-h2">{{ $t('cart.title') }}</h2>
          <button type="button" class="cart__close" @click="close">
            {{ $t('header.close') }}
            <i class="fa-solid fa-xmark cart__close-icon" aria-hidden="true"></i>
          </button>
        </div>
        <div class="offcanvas-body px-3 py-2 container">
          <div v-if="cartStore.getCartProducts?.length > 0" class="cart__items">
            <div v-for="item in cartStore.getCartProducts" :key="item.id">
              <div v-if="item?.product" class="card overflow-hidden cart__item">
                <button
                  v-if="isUnavailable(item)"
                  type="button"
                  class="cart__unavailable"
                  :aria-label="`${$t('cart.unavailable')}, ${deleteLabel(item)}`"
                  @keydown.enter="ignoreRepeat"
                  @click="removeItem(item, $event)"
                >
                  <i class="fa fa-exclamation-triangle" aria-hidden="true"></i>
                  <span class="cart__unavailable-title">{{ $t('cart.unavailable') }}</span>
                  <span class="cart__unavailable-action">{{ $t('cart.delete') }}</span>
                </button>
                <div class="row g-0">
                  <div
                    class="col-4 cart__image"
                    :style="imageStyle(item.product)"
                  />
                  <div class="col-8">
                    <div class="card-body d-flex flex-column justify-content-between">
                      <h5 class="card-title">
                        <template v-if="isUnavailable(item)">{{ shortName(item) }}</template>
                        <NuxtLink
                          v-else
                          :to="productPath(item)"
                          class="stretched-link cart__item-link"
                          :aria-label="item.product.name"
                          @click="onProductClick($event, productPath(item))"
                        >{{ shortName(item) }}</NuxtLink>
                      </h5>
                      <div v-if="!item.discount_each" class="card-text row">
                        <div class="col-12 cart__item-price price">{{ formatPrice(item.price) }}</div>
                      </div>
                      <div v-if="item.discount_each" class="card-text row">
                        <div class="col-6 cart__item-price price">
                          {{ formatPrice(item.price - item.discount_each) }}
                          <s class="col-8 price__original">{{ formatPrice(item.price) }}</s>
                        </div>
                      </div>
                      <div class="card-text row">
                        <div class="col-6 cart__item-qty">{{ $t('cart.qty') }} {{ item.quantity }}</div>
                        <!-- Under the overlay, which is the control of an unavailable product. -->
                        <div v-if="isUnavailable(item)" class="col-6 cart__item-delete" aria-hidden="true">{{ $t('cart.delete') }}</div>
                        <button
                          v-else
                          type="button"
                          class="col-6 cart__item-delete"
                          :aria-label="deleteLabel(item)"
                          @keydown.enter="ignoreRepeat"
                          @click="removeItem(item, $event)"
                        >{{ $t('cart.delete') }}</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="cart__empty text-center mt-5">{{ $t('cart.empty') }}</div>
        </div>
        <div class="cart__footer container">
          <div v-if="totals.discount" class="row">
            <div class="col-6">{{ $t('cart.promo') }}</div>
            <div class="col-6 text-right">-{{ formatPrice(totals.discount) }}</div>
          </div>
          <div class="row">
            <div class="col-6">{{ $t('cart.subtotal') }}</div>
            <div class="col-6 text-right">{{ formatPrice(totals.subtotal) }}</div>
          </div>
          <div class="row">
            <div class="col-6">{{ $t('cart.shipping') }}</div>
            <div class="col-6 text-right cart__shipping">{{ $t('cart.shipping_amount') }}</div>
          </div>
          <div class="row">
            <div class="col-12 text-center">
              <CustomButton
                :url="cartStore.getCart?.checkout_url"
                :disabled="isCheckoutDisabled"
                target="_self"
                :text="$t('cart.checkout')"
                icon="fa-credit-card"
              />
            </div>
          </div>
        </div>
      </div>
      <div class="offcanvas-backdrop fade show" @click="closeFromBackdrop"></div>
    </template>
  </client-only>
</template>

<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import { cartTotals } from '~/utils/cartTotals'
import { focusWithRing } from '~/utils/focus'
import type { CartItem, Product } from '~/types/swell'

const cartStore = useCartStore()
const mainStore = useMainStore()
const titleId = useId()
const drawer = ref<HTMLElement>()
const { t } = useI18n()
const formatPrice = usePriceFormat()
const localePath = useLocalePath()
const route = useRoute()
const totals = computed(() => cartTotals(cartStore.getCart))

// A line without a level is not known to be out of stock
const isUnavailable = (item: CartItem) => item.product?.stock_level != null && item.product.stock_level <= 0
const shortName = (item: CartItem) => item.product?.name && item.product.name.substring(0, 20) + '...'
const deleteLabel = (item: CartItem) => `${t('cart.delete')} ${item.product?.name}`
const productPath = (item: CartItem) => localePath({ name: 'products-product-slug', params: { slug: item.product?.slug } })
function imageStyle(product: Product) {
  const url = product.images?.[0]?.file?.url
  return url ? { backgroundImage: `url(${url})` } : undefined
}

function onProductClick(event: MouseEvent, path: string) {
  // The link prevents default for the clicks it handles itself (not with a modifier key).
  // The page already open changes no route, so the watcher below would not close the cart.
  if (event.defaultPrevented && path === route.path) close()
}

// Focus moves to the next delete control after a removal, where a held Enter would go on
// removing: one press removes one product.
function ignoreRepeat(event: KeyboardEvent) {
  if (event.repeat) event.preventDefault()
}

// After a removal the focused control is gone: move to the delete control now in its
// place, else the previous one, else the drawer.
async function removeItem(item: CartItem, event: MouseEvent) {
  const control = event.currentTarget as HTMLElement
  const deleteControls = () => [...drawer.value?.querySelectorAll<HTMLElement>('.cart__items button') ?? []]
  const index = deleteControls().indexOf(control)

  await cartStore.removeCartItem(item)
  await nextTick()

  // Failed or ignored, so the control stays; or the user has moved on.
  if (!cartStore.getCartOpened || cartStore.getCartProducts.some(other => other.id === item.id)) return
  const active = document.activeElement
  if (active && active !== document.body) return

  const controls = deleteControls()
  const next = controls[Math.min(index, controls.length - 1)] ?? drawer.value
  if (next) focusWithRing(next, showRing)
}

function close() {
  cartStore.setCartOpened(false)
}

// Where focus goes back to on close, and whether it shows a ring (keyboard users only).
let opener: HTMLElement | undefined
let showRing = false

function onClick(event: MouseEvent) {
  showRing = event.detail === 0
}

function closeFromBackdrop() {
  showRing = false
  close()
}

function onKeydown(event: KeyboardEvent) {
  // With the menu open over the cart, Escape belongs to the menu.
  if (event.key !== 'Escape' || !cartStore.getCartOpened || mainStore.navOpened) return
  showRing = true
  close()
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

// Sync: read the ring of the control in use before anything else reacts to the opening.
watch(() => cartStore.getCartOpened, (opened) => {
  if (opened) showRing = !!document.activeElement?.matches(':focus-visible')
}, { flush: 'sync' })

// Post: the drawer is rendered, and a menu that was open has handed focus back.
watch(() => cartStore.getCartOpened, (opened) => {
  if (!opened) return returnFocus()
  opener = document.activeElement as HTMLElement // an HTML page: a control or <body>
  drawer.value?.focus({ preventScroll: true })
}, { flush: 'post' })

watch(() => route.fullPath, close)

const isCheckoutDisabled = computed(() => {
  return cartStore.getCartProducts.some(item => item.product && isUnavailable(item))
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  const { checkout } = route.query
  cartStore.initializeCart({ checkoutId: typeof checkout === 'string' ? checkout : undefined })
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>
