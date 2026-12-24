<template>
  <div role="dialog" class="dialog newsletter-modal" v-if="mainStore.newsletter.isOpened">
    <div class="dialog__panel dialog__panel--split">
      <button type="button" :aria-label="$t('newsletter.close')" class="far fa-times-circle dialog__close" @click="dismiss"></button>
      <div class="dialog__image" v-bind:style="{ 'background-image': 'url(' + mainStore.newsletter.data?.image?.url +')' }"></div>
      <div class="dialog__content">
        <h1>{{ mainStore.newsletter.data?.title }}</h1>
        <p>{{ mainStore.newsletter.data?.description }}</p>
        <Newsletter />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'

const mainStore = useMainStore()
const { recorded, isRecorded, dismiss } = useNewsletterPrompt()
let timeoutId: ReturnType<typeof setTimeout> | undefined

// Browser only: nothing would clear a timer started during server rendering.
onMounted(() => {
  if (isRecorded()) return
  timeoutId = setTimeout(() => {
    // Another tab may have set the cookie in the meantime.
    if (!isRecorded()) mainStore.setNewsletterOpened(true)
  }, 10000)
})
watch(recorded, () => clearTimeout(timeoutId))
onBeforeUnmount(() => clearTimeout(timeoutId))
</script>
