<template>
  <div role="dialog" class="dialog message-modal" v-if="mainStore.messageOpened">
    <div class="dialog__panel dialog__panel--split">
      <i role="button" :aria-label="$t('newsletter.close')" class="far fa-times-circle dialog__close" @click="close"></i>
      <div v-if="mainStore.message?.image?.url" class="dialog__image" v-bind:style="{ 'background-image': 'url(' + mainStore.message.image.url +')' }"></div>
      <div class="dialog__content">
        <h1 v-if="mainStore.message?.title?.length">{{ mainStore.message.title[0]?.text }}</h1>
        <p v-if="mainStore.message?.description?.length" v-html="asHTML(mainStore.message.description)" />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { asHTML } from '@prismicio/client'

const mainStore = useMainStore()
const close = () => mainStore.setMessageOpened(false)
</script>
