<template>
  <!-- A 404 keeps the site around it; any other error leaves out what may have caused it -->
  <component :is="notFound ? NuxtLayout : 'div'">
    <main class="error-page">
      <div class="error-page__hero">
        <div class="container error-page__layout">
          <img
            class="error-page__photo"
            :src="mainStore.settings?.error_image?.url || '/error/bracelet.jpg'"
            alt=""
            width="673"
            height="673"
          />
          <div>
            <p class="error-page__status">{{ error?.statusCode }}</p>
            <h1 class="error-page__title">{{ $t(notFound ? 'error.notFound.title' : 'error.title') }}</h1>
            <p class="error-page__text">{{ $t(notFound ? 'error.notFound.text' : 'error.text') }}</p>
            <div class="error-page__actions">
              <template v-if="notFound">
                <NuxtLink :to="localePath('index')" class="button-simple error-page__button">{{ $t('error.home') }}</NuxtLink>
                <NuxtLink :to="localePath('products')" class="button-simple error-page__button error-page__button--outline">{{ $t('error.shop') }}</NuxtLink>
              </template>
              <!-- A full page load, to start again from a clean state -->
              <a v-else :href="home" class="button-simple error-page__button">{{ $t('error.home') }}</a>
            </div>
          </div>
        </div>
      </div>
      <div v-if="notFound" class="error-page__suggestions">
        <div class="container">
          <h2 class="error-page__label">{{ $t('error.suggestions.label') }}</h2>
          <ul class="error-page__cards">
            <li v-for="name in suggestions" :key="name">
              <NuxtLink :to="localePath(name)" class="error-page__card">
                <span class="error-page__card-title">{{ $t(`error.suggestions.${name}.title`) }}</span>
                <i class="fa-solid fa-arrow-right error-page__card-arrow" aria-hidden="true"></i>
                <span class="error-page__card-text">{{ $t(`error.suggestions.${name}.text`) }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </main>
  </component>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'
import { computed, onBeforeUnmount, resolveComponent } from 'vue'
import { useCartStore } from '~/stores/cart'

const props = defineProps<{ error?: NuxtError }>()

const NuxtLayout = resolveComponent('NuxtLayout')
const suggestions = ['products', 'events', 'artist', 'contact'] as const

const mainStore = useMainStore()
const cartStore = useCartStore()
const localePath = useLocalePath()
const { t } = useI18n()

const notFound = computed(() => props.error?.statusCode === 404)

// The cart and menu that watch the route are replaced on the way out of an error, so they miss the change and
// would stay opened on the next page
onBeforeUnmount(() => {
  cartStore.setCartOpened(false)
  mainStore.setNavOpened(false)
})

// The home link takes its language from the URL, so it does not depend on the locale i18n was left with. On the
// server the request is Nuxt's internal error one, and `ssrContext.url` holds the address the visitor asked for.
const path = useNuxtApp().ssrContext?.url ?? window.location.pathname
const home = /^\/en([/?#]|$)/.test(path) ? '/en' : '/'

// `app.vue`, which sets the language of every other page, is not rendered here
const localeHead = useLocaleHead({ dir: false, seo: false })
useHead(computed(() => ({
  title: `${t(notFound.value ? 'error.notFound.title' : 'error.title')} | La Bête`,
  htmlAttrs: localeHead.value.htmlAttrs,
})))
</script>
