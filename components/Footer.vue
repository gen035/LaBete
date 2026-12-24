<template>
  <footer class="footer">
    <div class="container footer__newsletter">
      <div>
        <h2 class="footer__title">{{ $t('footer.newsletter.title') }}</h2>
        <p class="footer__intro">{{ $t('footer.newsletter.text') }}</p>
      </div>
      <Newsletter />
    </div>

    <div class="container footer__main">
      <div class="footer__about">
        <NuxtLink
          v-if="logo?.url"
          :to="localePath('index')"
          class="footer__logo-link"
          data-track=""
          data-track-category="footer"
          data-track-action="click"
          data-track-label="Logo"
        >
          <Media classes="footer__logo" :image="logo" alt-prop="La Bête" :lazy="false" />
        </NuxtLink>
        <p class="footer__tagline">{{ $t('footer.tagline') }}</p>
      </div>

      <nav v-for="group in linkGroups" :key="group.title" :aria-labelledby="`${id}-${group.title}`">
        <h2 :id="`${id}-${group.title}`" class="footer__heading">{{ $t(group.title) }}</h2>
        <ul class="footer__links">
          <li v-for="route in group.routes" :key="route">
            <NuxtLink :to="localePath(route)" class="footer__link">{{ labels[route] }}</NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="footer__follow">
        <template v-if="socialLinks.length">
          <h2 class="footer__heading">{{ $t('footer.follow') }}</h2>
          <ul class="footer__social">
            <li v-for="link in socialLinks" :key="link.label">
              <a
                :href="link.url"
                class="pill footer__social-link"
                target="_blank"
                rel="noopener"
                data-track=""
                data-track-category="footer"
                data-track-action="click"
                :data-track-label="link.trackLabel"
              >
                {{ link.label }}
              </a>
            </li>
          </ul>
        </template>
        <p class="footer__shipping">
          <i class="fa-solid fa-truck footer__shipping-icon" aria-hidden="true"></i>
          {{ $t('footer.shipping') }}
        </p>
      </div>
    </div>

    <div class="footer__legal">
      <div class="container footer__legal-inner">
        <p>{{ mainStore.settings?.footer_copyright?.[0]?.text }} {{ year }}</p>
        <ul class="footer__policy">
          <li v-for="policy in policies" :key="policy.route">
            <NuxtLink :to="localePath(policy.route)" class="footer__legal-link">{{ $t(policy.label) }}</NuxtLink>
          </li>
          <li>
            <button type="button" class="footer__legal-link" @click="mainStore.setCookiePreferencesModal(true)">
              {{ $t('footer.cookies') }}
            </button>
          </li>
        </ul>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
const linkGroups = [
  { title: 'footer.discover', routes: ['products', 'creations', 'videos', 'blog'] },
  { title: 'footer.brand', routes: ['brand', 'artist', 'events', 'contact'] },
]

const policies = [
  { route: 'privacy-policy', label: 'footer.policy.privacy' },
  { route: 'cookie-policy', label: 'footer.policy.cookie' },
  { route: 'return', label: 'footer.policy.return' },
]

const mainStore = useMainStore()
const localePath = useLocalePath()
const { t, tm, rt } = useI18n()
const id = useId()
const year = new Date().getFullYear()

const logo = computed(() => mainStore.settings?.header_logo)

// Same wording as the header menu and the top bar, keyed by route name.
const labels = computed<Record<string, string>>(() => ({
  ...Object.fromEntries((tm('nav.links') as { name: string, text: string }[]).map(link => [rt(link.name), rt(link.text)])),
  contact: t('top.contact.text'),
}))

const socialLinks = computed(() => {
  const settings = mainStore.settings
  return [
    { label: 'Instagram', trackLabel: 'Instagram', url: settings?.instagram_link?.url },
    { label: 'Facebook', trackLabel: 'Facebook', url: settings?.facebook_link?.url },
    { label: 'Messenger', trackLabel: 'Facebook Messenger', url: settings?.facebook_messenger_link?.url },
    { label: 'LinkedIn', trackLabel: 'LinkedIn', url: settings?.linkedin_link?.url },
  ].filter(link => link.url)
})
</script>
