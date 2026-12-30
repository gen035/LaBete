<template>
  <client-only>
    <section v-if="!seen" class="cookie-banner" :aria-labelledby="titleId">
      <div class="container cookie-banner__layout">
        <span class="cookie-banner__icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5M8.5 8.5v.01M16 15.5v.01M12 12v.01M11 17v.01M7 14v.01" />
          </svg>
        </span>
        <h2 :id="titleId" class="cookie-banner__title">{{ $t('cookie.title') }}</h2>
        <p class="cookie-banner__text">
          {{ $t('cookie.text') }}
          <NuxtLink :to="localePath('privacy-policy')" class="cookie-banner__link">{{ $t('cookie.policy') }}</NuxtLink>.
        </p>
        <div class="cookie-banner__buttons">
          <button type="button" class="button-simple" @click="acceptAll">{{ $t('cookie.accept') }}</button>
          <button type="button" class="button-simple button-simple--outline" @click="refuseAll">{{ $t('cookie.refuse') }}</button>
          <button type="button" class="cookie-banner__customize" @click="customize">
            {{ $t('cookie.customize') }} <span class="cookie-banner__customize-more">{{ $t('cookie.customize_more') }}</span>
          </button>
        </div>
      </div>
    </section>
  </client-only>
</template>

<script setup lang="ts">
import { focusClicked } from '~/utils/focus'

const mainStore = useMainStore()
const localePath = useLocalePath()
const titleId = useId()
const { seen, acceptAll, refuseAll } = useCookieConsent()

// The banner stays behind the settings: closing them without a choice comes back to it.
function customize(event: MouseEvent) {
  focusClicked(event)
  mainStore.setCookiePreferencesModal(true)
}
</script>
