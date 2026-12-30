<template>
  <dialog
    ref="dialog"
    class="mobile-nav"
    tabindex="-1"
    :aria-label="$t('header.nav')"
    @cancel="showRing = true"
    @close="onClose"
    @click="onClick"
  >
    <MobileBar class="mobile-nav__bar" in-menu />
    <div class="mobile-nav__body">
      <nav>
        <ul>
          <li v-for="link in links" :key="link.name">
            <NuxtLink :to="localePath(link.name)" class="mobile-nav__link" :aria-current="navCurrent(link.name)">
              <span class="mobile-nav__label">{{ link.text }}</span>
              <i class="fa-solid fa-chevron-right mobile-nav__chevron" aria-hidden="true"></i>
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <NuxtLink :to="localePath('products')" class="mobile-nav__cta">{{ $t('header.shop') }}</NuxtLink>

      <div class="mobile-nav__meta">
        <NuxtLink :to="localePath('contact')" class="mobile-nav__contact">
          <i class="fa-regular fa-message mobile-nav__contact-icon" aria-hidden="true"></i>
          <span class="mobile-nav__label">{{ $t('top.contact.text') }}</span>
        </NuxtLink>
        <div role="group" class="mobile-nav__language" :aria-label="$t('header.language')">
          <NuxtLink
            v-for="language in languages"
            :key="language.code"
            :to="languagePath(language.code)"
            :class="['mobile-nav__language-link', { 'is-active': language.code === locale }]"
            :lang="language.code"
            :aria-label="language.name"
            @click="chooseLanguage(language.code)"
          >
            {{ language.code.toUpperCase() }}
          </NuxtLink>
        </div>
      </div>

      <SocialLinks category="nav" class="mobile-nav__social" />
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { useLanguagePreference } from '~/composables/useLanguagePreference'
import { focusWithRing } from '~/utils/focus'

const languages = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
] as const

const mainStore = useMainStore()
const cartStore = useCartStore()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const navCurrent = useNavCurrent()
const { choose: chooseLanguage } = useLanguagePreference()
const { locale, tm, rt } = useI18n()
const route = useRoute()
const dialog = ref<HTMLDialogElement>()

const links = computed(() =>
  // vue-i18n types `tm` as a generic message value, not the array it returns
  (tm('nav.links') as { name: string, text: string }[]).map(link => ({ name: rt(link.name), text: rt(link.text) })),
)

// An unmatched address has no translation: go to the other language's home page
const languagePath = (code: 'fr' | 'en') => switchLocalePath(code) || localePath('index', code)

// Where focus goes back to on close, and whether it shows a ring (keyboard users only).
let opener: HTMLElement | undefined
let showRing = false

function close() {
  mainStore.setNavOpened(false)
}

function onClick(event: MouseEvent) {
  const control = event.target instanceof Element ? event.target.closest('a, button') : null
  if (!control) return
  showRing = event.detail === 0
  // A link to the current page changes no route, so the click has to close the menu.
  if (control.tagName === 'A') close()
}

// Also runs when the browser closes the dialog itself (Escape), so the store never stays opened.
function onClose() {
  // The event is queued: ignore it if the menu has been reopened since.
  if (dialog.value?.open) return
  close()
  // An open cart drawer handles its own focus.
  if (opener && !cartStore.getCartOpened) focusWithRing(opener, showRing)
}

watch(() => mainStore.navOpened, (opened) => {
  if (!opened) return dialog.value?.close()
  opener = document.activeElement as HTMLElement // an HTML page: the Menu button or <body>
  showRing = opener.matches(':focus-visible')
  dialog.value?.showModal()
  dialog.value?.scrollTo(0, 0) // a dialog keeps its scroll position between openings
  // Focusing a control here would ring it after a tap in WebKit.
  dialog.value?.focus()
})
watch(() => route.fullPath, close)

// The menu only exists below md (768px).
let desktop: MediaQueryList
function closeOnDesktop(event: MediaQueryListEvent) {
  if (event.matches) close()
}

onMounted(() => {
  desktop = window.matchMedia('(min-width: 768px)')
  desktop.addEventListener('change', closeOnDesktop)
})
onBeforeUnmount(() => desktop.removeEventListener('change', closeOnDesktop))
</script>
