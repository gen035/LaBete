<template>
  <div class="mobile-bar">
    <NuxtLink
      :to="localePath('index')"
      class="mobile-bar__logo-link"
      aria-label="La Bête"
      data-track=""
      data-track-category="nav"
      data-track-action="click"
      data-track-label="Logo"
    >
      <Media classes="mobile-bar__logo" :image="mainStore.settings?.header_logo" alt-prop="La Bête" :lazy="false" />
    </NuxtLink>
    <button type="button" class="mobile-bar__button mobile-bar__cart" :aria-label="$t('header.cart')" @click="openCart">
      <i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>
      <span :class="['cart-badge', 'mobile-bar__badge', { 'cart-badge--has-products': cartStore.getCartProductsCount > 0 }]"></span>
    </button>
    <button
      v-if="inMenu"
      type="button"
      class="mobile-bar__button mobile-bar__close"
      @click="mainStore.setNavOpened(false)"
    >
      {{ $t('header.close') }}
      <i class="fa-solid fa-xmark mobile-bar__close-icon" aria-hidden="true"></i>
    </button>
    <button
      v-else
      type="button"
      class="mobile-bar__button mobile-bar__menu"
      aria-haspopup="dialog"
      :aria-expanded="mainStore.navOpened"
      @click="openMenu"
    >
      {{ $t('header.menu') }}
      <span class="mobile-bar__burger" aria-hidden="true"></span>
    </button>
  </div>
</template>

<script setup lang="ts">
// The same bar sits in the header and at the top of the menu dialog.
defineProps<{ inMenu?: boolean }>()

const mainStore = useMainStore()
const cartStore = useCartStore()
const localePath = useLocalePath()

// WebKit does not focus a tapped or clicked button, which leaves the dialog nothing to
// return focus to. A click without a pointer (detail 0) comes from the keyboard.
function openMenu(event: MouseEvent) {
  const options = { focusVisible: event.detail === 0 }
  ;(event.currentTarget as HTMLElement).focus(options) // the listener is on the button
  mainStore.setNavOpened(true)
}

// The cart drawer would sit under the modal menu, so the menu closes first.
function openCart() {
  mainStore.setNavOpened(false)
  cartStore.setCartOpened(true)
}
</script>
