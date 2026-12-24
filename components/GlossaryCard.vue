<template>
  <div class="col-lg-4 col-sm-6 my-2">
    <div class="glossary-card p-3 d-flex flex-column">
      <figure>
        <Media :image="data.image" placeholder="horizontal" />
      </figure>
      <div class="glossary-card__body">
        <div
          v-html="asHTML(data.title)"
        />
        <div
          v-html="asHTML(data.content)"
        />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { asHTML } from '@prismicio/client'
import type { GlossaryCardData } from '~/types/prismic'

defineProps<{
  data: GlossaryCardData
}>()
</script>
