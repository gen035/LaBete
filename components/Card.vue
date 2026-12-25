<template>
  <a
    :href="computedHref"
    @click="goTo()"
    :title="card.title[0]?.text"
  >
    <Media
      classes="d-none d-md-block d-lg-block"
      :image="card.image"
    />
    <Media
      classes="d-block d-md-none d-lg-none"
      :image="card.image_mobile"
    />
    <h2>{{ card.title[0]?.text }}</h2>
  </a>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import type { CardData } from '~/types/prismic'
import { useMainStore } from '~/stores/main'

const props = defineProps<{
  card: CardData
}>()

const { locale } = useI18n()
const mainStore = useMainStore()

// The page a link points at, without its language ('' for a home page), with its query and anchor
const pageOf = (url: string) => {
  try {
    const { pathname, search, hash } = new URL(url, 'https://la-bete.com')
    const segment = pathname.split('/').filter(Boolean).pop()
    return (!segment || segment === 'en' ? '' : segment) + search + hash
  } catch {
    return '#' // Unparsable: same as no link
  }
}

const computedHref = computed(() => {
  if (props.card.open_modal) return 'javascript:void(0);' // Avoid page navigation when modal is true
  const url = props.card.link?.url
  const prefix = locale.value === 'en' ? '/en' : ''
  return `${prefix}/${url ? pageOf(url) : '#'}`
})

const goTo = () => {
  if (props.card.open_modal) mainStore.setMessageOpened(true)
}
</script>
