<template>
  <div class="container error">
    <div class="row">
      <div class="col-md-12 text-center">
        <h1>{{ $t('error.title') }}</h1>
        <p v-if="error?.statusCode === 404">
          {{ $t('error.notFound.text') }}
        </p>
        <button class="button-simple" @click="goHome">{{ $t('error.home') }}</button>
        <Media
          classes="error__image"
          :image="mainStore.settings?.error_image"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error?: NuxtError }>()

const mainStore = useMainStore()

// `app.vue`, which sets the language of every other page, is not rendered here
const localeHead = useLocaleHead({ dir: false, seo: false })
useHead(computed(() => ({ htmlAttrs: localeHead.value.htmlAttrs })))

// The language is read from the URL: an error can come before i18n is set up
const goHome = () => clearError({ redirect: /^\/en(\/|$)/.test(window.location.pathname) ? '/en' : '/' })
</script>
