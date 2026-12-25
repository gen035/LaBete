<template>
  <client-only>
    <div>
      <div
          role="dialog"
          :aria-label="$t('cookie.text')"
          class="cookie-banner"
          v-if="mainStore.cookieModalOpened && !labeteCookieSeen"
      >
        <div class="cookie-banner__panel">
          <div class="cookie-banner__content" v-html="$t('cookie.text')" />
          <div class="cookie-banner__buttons">
            <CustomButton
                @click="accept"
                :aria-label="$t('cookie.accept')"
                :text="$t('cookie.accept')"
                icon="fa-check"
            />
            <CustomButton
                @click="openSettings"
                :aria-label="$t('cookie.accept')"
                :text="$t('cookie.params')"
                icon="fa-cog"
            />
          </div>
        </div>
      </div>
    </div>
  </client-only>
</template>
<script setup lang="ts">
import { useMainStore } from '~/stores/main'

const mainStore = useMainStore()
const labeteCookieSeen = useCookie<boolean | null>('labete_cookie_seen', { maxAge: 365 * 24 * 60 * 60 })
const labetePrivacyPerf = useCookie<boolean | null>('LABETE_PRIVACY_PERF', { maxAge: 365 * 24 * 60 * 60 })
const labetePrivacyPerso = useCookie<boolean | null>('LABETE_PRIVACY_PERSO', { maxAge: 365 * 24 * 60 * 60 })

const forcePageReload = () => {
  window.location.reload()
}

const setModalCookie = () => {
  mainStore.setCookieModal(false)
  labeteCookieSeen.value = true
  forcePageReload()
}

const accept = () => {
  labetePrivacyPerf.value = true
  labetePrivacyPerso.value = true
  setModalCookie()
}

const openSettings = () => {
  mainStore.setCookieModal(false)
  mainStore.setCookiePreferencesModal(true)
}
</script>
