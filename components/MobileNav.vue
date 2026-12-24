<template>
  <dialog
    ref="dialog"
    class="mobile-nav"
    :aria-label="$t('header.nav')"
    @close="close"
    @click="closeOnLink"
  >
    <MobileBar class="mobile-nav__bar" in-menu />
    <div class="mobile-nav__body">
      <nav>
        <ul>
          <li v-for="link in links" :key="link.name">
            <NuxtLink :to="localePath(link.name)" class="mobile-nav__link">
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
          {{ $t('top.contact.text') }}
        </NuxtLink>
        <div role="group" class="mobile-nav__language" :aria-label="$t('header.language')">
          <NuxtLink
            v-for="language in languages"
            :key="language.code"
            :to="switchLocalePath(language.code)"
            :class="['mobile-nav__language-link', { 'is-active': language.code === locale }]"
            :lang="language.code"
            :aria-label="language.name"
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
const languages = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
] as const

const mainStore = useMainStore()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const { locale, tm, rt } = useI18n()
const route = useRoute()
const dialog = ref<HTMLDialogElement>()

const links = computed(() =>
  (tm('nav.links') as { name: string, text: string }[]).map(link => ({ name: rt(link.name), text: rt(link.text) })),
)

// Also runs when the browser closes the dialog itself (Escape), so the store never stays opened.
function close() {
  mainStore.setNavOpened(false)
}

// A link to the current page changes no route, so the click has to close the menu.
function closeOnLink(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest('a')) close()
}

watch(() => mainStore.navOpened, (opened) => {
  if (opened) dialog.value?.showModal()
  else dialog.value?.close()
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
