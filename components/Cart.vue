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
            <div v-for="(item, index) in cartStore.getCartProducts" :key="index">
              <div
                v-if="item?.product"
                role="button"
                :aria-label="item?.product?.name"
                class="card overflow-hidden cart__item"
                @click="goTo(item)"
              >
                <div
                  role="button"
                  :aria-label="$t('cart.delete')"
                  v-if="item.product.stock_level <= 0"
                  class="cart__unavailable"
                  @click="removeItem(item)"
                >
                  <i class="fa fa-exclamation-triangle" aria-hidden="true"></i>
                  <h3>{{ $t('cart.unavailable') }}</h3>
                  <p>{{ $t('cart.delete') }}</p>
                </div>
                <div class="row g-0">
                  <div
                    class="col-4 cart__image"
                    :style="{ backgroundImage: `url(${item.product.images[0].file.url})` }"
                  />
                  <div class="col-8">
                    <div class="card-body d-flex flex-column justify-content-between">
                      <h5 class="card-title">{{ item.product.name && item.product.name.substring(0, 20) + '...' }}</h5>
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
                        <div
                          role="button"
                          :aria-label="$t('cart.delete')"
                          class="col-6 cart__item-delete"
                          @click.stop="removeItem(item)"
                        >{{ $t('cart.delete') }}</div>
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
          <div v-if="cartStore.getCart?.discount_total" class="row">
            <div class="col-6">{{ $t('cart.promo') }}</div>
            <div class="col-6 text-right">-{{ formatPrice(cartStore.getCart?.discount_total || 0) }}</div>
          </div>
          <div class="row">
            <div class="col-6">{{ $t('cart.subtotal') }}</div>
            <div class="col-6 text-right">{{ formatPrice(cartStore.getCart?.grand_total || 0) }}</div>
          </div>
          <div class="row">
            <div class="col-6">{{ $t('cart.shipping') }}</div>
            <div class="col-6 text-right cart__shipping">{{ $t('cart.shipping_amount') }}</div>
          </div>
          <div class="row">
            <div class="col-12 text-center">
              <CustomButton
                :aria="$t('cart.checkout')"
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
import { focusWithRing } from '~/utils/focus'

const cartStore = useCartStore()
const mainStore = useMainStore()
const titleId = useId()
const drawer = ref<HTMLElement>()
const { locale } = useI18n()
const formatPrice = usePriceFormat()
const route = useRoute()
const router = useRouter()

function removeItem(product: any) {
  cartStore.removeCartItem(product)
}

function goTo(item: any) {
  const slug = item.product?.slug
  const inStock = item.product?.stock_level > 0
  if (!inStock) { return }
  const pathPrefix = locale.value === 'en' ? `/${locale.value}/products/product/` : '/produits/produit/'
  const path = `${pathPrefix}${slug}`
  // The page already open changes no route, so the watcher below would not close the cart.
  if (path === route.path) close()
  router.push(path)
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
  const candidates = [opener, ...document.querySelectorAll<HTMLElement>('.mobile-bar__cart, .header__logo-wrapper a')]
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
  return cartStore.getCartProducts.some((item: any) => item.product && item.product.stock_level <= 0)
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  const { checkout: checkoutId } = route.query
  cartStore.initializeCart({ checkoutId: checkoutId as string | undefined })
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>
