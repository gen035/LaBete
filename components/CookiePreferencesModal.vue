<template>
  <client-only>
    <div>
      <div
          role="dialog"
          class="dialog cookie-preferences"
          v-if="mainStore.cookiePreferencesModalOpened"
      >
        <div class="dialog__panel cookie-preferences__panel">
          <div class="cookie-preferences__header">
            <h1>{{ $t('cookie.params') }}</h1>
          </div>

          <div class="cookie-preferences__item">
            <div class="cookie-preferences__text">
              <h3>{{ $t('cookie.list.essential') }}</h3>
              <p>{{ $t('cookie.list.essential_description') }}</p>
            </div>
            <div class="form-check form-switch">
              <input class="form-check-input" type="checkbox" checked disabled>
            </div>
          </div>

          <div class="cookie-preferences__item">
            <div class="cookie-preferences__text">
              <h3>{{ $t('cookie.list.performance') }}</h3>
              <p>{{ $t('cookie.list.performance_description') }}</p>
            </div>
            <div class="form-check form-switch">
              <input
                class="form-check-input"
                type="checkbox"
                v-model="perfEnabled"
                id="perfCheck"
                @change="setCookieCategory('LABETE_PRIVACY_PERF')"
              >
            </div>
          </div>

          <div class="cookie-preferences__item">
            <div class="cookie-preferences__text">
              <h3>{{ $t('cookie.list.personalisation') }}</h3>
              <p>{{ $t('cookie.list.personalisation_description') }}</p>
            </div>
            <div class="form-check form-switch">
              <input
                class="form-check-input"
                type="checkbox"
                v-model="persoEnabled"
                id="persoCheck"
                @change="setCookieCategory('LABETE_PRIVACY_PERSO')"
              >
            </div>
          </div>

          <CustomButton
              @click="save"
              :aria-label="$t('cookie.save')"
              :text="$t('cookie.save')"
              icon="fa-save"
          />
        </div>
      </div>
    </div>
  </client-only>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useMainStore } from '~/stores/main'

const mainStore = useMainStore()
const labeteCookieSeen = useCookie<boolean | null>('labete_cookie_seen', { maxAge: 365 * 24 * 60 * 60 })
const labetePrivacyPerf = useCookie<boolean | null>('LABETE_PRIVACY_PERF', { maxAge: 365 * 24 * 60 * 60 })
const labetePrivacyPerso = useCookie<boolean | null>('LABETE_PRIVACY_PERSO', { maxAge: 365 * 24 * 60 * 60 })
// Cookies to clear when revoking consent categories
const cookieGa = useCookie('_ga')
const cookieGid = useCookie('_gid')
const cookieGat = useCookie('_gat')
const cookieI18n = useCookie('i18n_redirected')
const cookieNewsletter = useCookie('labete_newsletter')
const cookieSeen = useCookie('labete_cookie_seen')

// The switches start from the cookies, then keep their own state.
const perfEnabled = ref(!!labetePrivacyPerf.value)
const persoEnabled = ref(!!labetePrivacyPerso.value)

type Category = 'LABETE_PRIVACY_PERF' | 'LABETE_PRIVACY_PERSO'

const deleteCookies = (category: Category) => {
  if (category === 'LABETE_PRIVACY_PERF') {
    cookieGa.value = null
    cookieGid.value = null
    cookieGat.value = null
  } else {
    cookieI18n.value = null
    cookieNewsletter.value = null
    cookieSeen.value = null
  }
}

const setCookieCategory = (category: Category) => {
  const consent = category === 'LABETE_PRIVACY_PERF' ? labetePrivacyPerf : labetePrivacyPerso
  if (consent.value) {
    consent.value = null
    deleteCookies(category)
  } else {
    consent.value = true
  }
}

const save = () => {
  labeteCookieSeen.value = true
  window.location.reload()
}
</script>
