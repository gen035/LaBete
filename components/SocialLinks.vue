<template>
  <div v-if="links.length" class="social-links">
    <slot />
    <ul class="social-links__list">
      <li v-for="link in links" :key="link.label">
        <a
          :href="link.url"
          class="pill social-links__link"
          target="_blank"
          rel="noopener"
          data-track=""
          :data-track-category="category"
          data-track-action="click"
          :data-track-label="link.trackLabel"
        >
          {{ link.label }}
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
defineProps<{ category: 'footer' | 'nav' }>()

const mainStore = useMainStore()

const links = computed(() => {
  const settings = mainStore.settings
  return [
    { label: 'Instagram', trackLabel: 'Instagram', url: settings?.instagram_link?.url },
    { label: 'Facebook', trackLabel: 'Facebook', url: settings?.facebook_link?.url },
    { label: 'Messenger', trackLabel: 'Facebook Messenger', url: settings?.facebook_messenger_link?.url },
    { label: 'LinkedIn', trackLabel: 'LinkedIn', url: settings?.linkedin_link?.url },
  ].filter(link => link.url)
})
</script>
