<template>
  <client-only>
    <dialog ref="dialog" class="cookie-preferences" tabindex="-1" :aria-labelledby="titleId" @close="close">
      <div v-if="mainStore.cookiePreferencesModalOpened" class="cookie-preferences__panel">
        <div class="cookie-preferences__header">
          <h2 :id="titleId" class="cookie-preferences__title">{{ $t('cookie.settings') }}</h2>
          <button type="button" class="cookie-preferences__close" :aria-label="$t('header.close')" @click="close">
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>

        <div class="cookie-preferences__body">
          <p class="cookie-preferences__intro">{{ $t('cookie.intro', { link: $t('footer.cookies') }) }}</p>

          <div class="cookie-preferences__item">
            <div>
              <h3 class="cookie-preferences__name">{{ $t('cookie.list.essential') }}</h3>
              <p class="cookie-preferences__description">{{ $t('cookie.list.essential_description') }}</p>
            </div>
            <span class="cookie-preferences__always">{{ $t('cookie.always') }}</span>
          </div>

          <div v-for="category in categories" :key="category" class="cookie-preferences__item">
            <div>
              <h3 class="cookie-preferences__name">
                <label :for="`${id}-${category}`">{{ $t(`cookie.list.${category}`) }}</label>
              </h3>
              <p :id="`${id}-${category}-description`" class="cookie-preferences__description">{{ $t(`cookie.list.${category}_description`) }}</p>
            </div>
            <input
              :id="`${id}-${category}`"
              v-model="draft[category]"
              type="checkbox"
              role="switch"
              class="cookie-preferences__switch"
              :aria-describedby="`${id}-${category}-description`"
            >
          </div>

          <p class="cookie-preferences__policies">
            <NuxtLink :to="localePath('cookie-policy')" @click="close">{{ $t('footer.policy.cookie') }}</NuxtLink>
            ·
            <NuxtLink :to="localePath('privacy-policy')" @click="close">{{ $t('footer.policy.privacy') }}</NuxtLink>
          </p>
        </div>

        <div class="cookie-preferences__footer">
          <button type="button" class="button-simple button-simple--outline cookie-preferences__refuse" @click="refuseAll">{{ $t('cookie.refuse_all') }}</button>
          <button type="button" class="button-simple button-simple--outline" @click="acceptAll">{{ $t('cookie.accept') }}</button>
          <button type="button" class="button-simple cookie-preferences__save" @click="save(draft)">{{ $t('cookie.save') }}</button>
        </div>
      </div>
    </dialog>
  </client-only>
</template>

<script setup lang="ts">
const categories = ['performance', 'personalisation', 'media'] as const

const mainStore = useMainStore()
const localePath = useLocalePath()
const id = useId()
const titleId = useId()
const dialog = ref<HTMLDialogElement>()
const { choices, save, acceptAll, refuseAll } = useCookieConsent()

// What the switches show; written to the cookies by "save" only.
const draft = ref(choices())

const close = () => mainStore.setCookiePreferencesModal(false)

// Post: the panel is rendered. The browser gives focus back to the opener on close.
watch(() => mainStore.cookiePreferencesModalOpened, (opened) => {
  if (!opened) return dialog.value?.close()
  draft.value = choices()
  dialog.value?.showModal()
  // Focusing the close button here would ring it after a tap in WebKit.
  dialog.value?.focus({ preventScroll: true })
}, { flush: 'post' })
</script>
