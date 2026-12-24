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

const computedHref = computed(() => {
  if (props.card.open_modal) return 'javascript:void(0);' // Avoid page navigation when modal is true
  const url = props.card.link?.url || '#'
  const prefix = locale.value === 'en' ? '/en' : ''
  return `${prefix}/${url.split('/').pop()}`
})

const goTo = () => {
  if (props.card.open_modal) mainStore.setMessageOpened(true)
}
</script>
