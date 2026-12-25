<template>
  <section
    :class="`block block--${size} container-fluid`"
    :id="`block${index}`">
    <div
      :class="`row ${isOdd}`"
    >
      <div :class="[
        block.image.url ? 'col-lg-6' : 'col-md-12',
        'd-flex',
        'align-items-center',
        'block__text'
      ]">
        <div>
          <div v-html="asHTML(block.description)" />
          <a class="button-simple" v-if="block.button?.data?.url" :href="block.button.data.url.url">{{block.button?.data?.text}}</a>
        </div>
      </div>
      <div v-if="block.image.url && imageType === 'background'" class="col-lg-6 block__img" :style="{backgroundImage: `url(${block.image.url})`, backgroundSize: 'cover', backgroundRepeat: 'no-repeat', backgroundPosition: 'center right'}" />
      <div v-if="block.image.url && imageType === 'img'" class="col-lg-6 block__img d-flex align-items-center"><Media :image="block.image" :placeholder="placeholder"/></div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { asHTML } from '@prismicio/client'
import type { ResolvedHomePageBlockData } from '~/types/prismic'

const props = withDefaults(defineProps<{
  block: ResolvedHomePageBlockData
  size?: string
  imageType?: string
  index?: number
  placeholder?: string
}>(), {
  size: 'standard',
  imageType: 'background',
  index: 0,
  placeholder: 'horizontal',
})

const isOdd = computed(() => props.index % 2 === 1 ? 'flex-row-reverse' : '')
</script>
