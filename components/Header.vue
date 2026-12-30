<template>
  <div>
    <div class="top-bar">
      <div class="top-bar__shipping">
        {{$t('top.shipping')}}
      </div>
      <ul class="top-bar__list d-none d-md-inline-block d-lg-inline-block">
        <li>
          <NuxtLink
            :to="localePath('contact')"
          >
            <i class="fa fa-comment" aria-hidden="true" :aria-label="$t('top.contact.text')"></i>
            {{ $t('top.contact.text') }}
          </NuxtLink>
        </li>
        <li>
          <NuxtLink :to="languagePath('fr')" @click="chooseLanguage('fr')">Français</NuxtLink>
        </li>
        <li>
          <NuxtLink :to="languagePath('en')" @click="chooseLanguage('en')">English</NuxtLink>
        </li>
      </ul>
    </div>
    <header class="d-md-none">
      <MobileBar />
    </header>
    <header class="header container d-none d-md-block">
      <div class="row align-items-center">
        <div class="col-md-12 col-lg-3 header__logo-wrapper">
          <NuxtLink :to="localePath('index')" title="La Bete" data-track="" data-track-category="nav" data-track-action="click" data-track-label="Logo">
            <Media
              classes="header__logo"
              :image="mainStore.settings?.header_logo"
              :lazy="false"
            />
          </NuxtLink>
        </div>
        <div class="col-lg-9 col-md-12 header__nav-wrapper">
          <ul role="menubar" class="header__nav">
            <li
              role="menuitem"
              v-for="(link, index) in nav"
              :key="index"
            >
              <NuxtLink
                :to="localePath(link.name)"
                :aria-current="navCurrent(link.name)"
              >
                {{ link.text }}
              </NuxtLink>
            </li>
          </ul>
          <button type="button" class="header__cart" :aria-label="$t('header.cart')" @click="openCart">
            <i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>
            <span :class="['cart-badge', 'header__cart-badge', { 'cart-badge--has-products': cartStore.getCartProductsCount > 0 }]"></span>
          </button>
        </div>
      </div>
    </header>
    <div v-if="promo" class="promotion">{{promo}}</div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { useLanguagePreference } from '~/composables/useLanguagePreference'
import { useCartStore } from '~/stores/cart'
import { useMainStore } from '~/stores/main'
import { focusClicked } from '~/utils/focus'

const mainStore = useMainStore()
const cartStore = useCartStore()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const navCurrent = useNavCurrent()
const { choose: chooseLanguage } = useLanguagePreference()
const { tm, rt } = useI18n()

// An unmatched address has no translation: go to the other language's home page
const languagePath = (code: 'fr' | 'en') => switchLocalePath(code) || localePath('index', code)

const promo = computed(() => mainStore.settings?.promo)

const nav = computed(() => {
  // vue-i18n types `tm` as a generic message value, not the array it returns
  const links = tm('nav.links') as { name: string, text: string }[]
  if (!Array.isArray(links)) return []
  return links.map(link => ({ name: rt(link.name), text: rt(link.text) }))
})

const openCart = (event: MouseEvent) => {
  // The drawer returns focus to the button, which WebKit does not focus on click.
  focusClicked(event)
  cartStore.setCartOpened(true)
}
</script>
