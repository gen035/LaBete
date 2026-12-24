<template>
  <section class="content creations">
    <section v-if="content" class="container">
      <div class="row">
        <div
            v-html="asHTML(content.title)"
            class="col-md-12"
        />
      </div>
      <div class="row">
        <div class="col-2 creations__img" v-for="(image, imageIndex) in images" :key="imageIndex" @click="index = imageIndex">
          <Media :image="image" />
        </div>
      </div>
      <ClientOnly>
        <LightGallery
            :images="images"
            :index="index"
            :disable-scroll="false"
            @close="index = null"
        />
      </ClientOnly>
    </section>
  </section>
</template>

<script setup lang="ts">
import { asText, asHTML } from '@prismicio/client'
import type { CreationsData, SeoData, SeoDocument } from '~/types/prismic'

defineI18nRoute({
  paths: {
    fr: '/nos-creations',
    en: '/our-creations'
  }
})

const { $prismic } = useNuxtApp()
const { locale } = useI18n()

const index = ref<number | null>(null)

const { data: content } = useAsyncData(`creations-${locale.value}`, async () => {
  try {
    const docs = await $prismic.client.getAllByType('creations', { lang: `${locale.value}-ca` })
    const [first] = docs
    if (!first) return null
    const doc: CreationsData & { _seo?: SeoData | null } = first.data
    if (doc.seo?.id) {
      const seoDoc = await $prismic.client.getByID<SeoDocument>(doc.seo.id, { lang: '*' }).catch(() => null)
      doc._seo = seoDoc?.data ?? null
    }
    return doc
  } catch (err) {
    console.error('[creations] Failed to fetch Prismic data:', (err instanceof Error && err.message) || String(err))
    return null
  }
})

const images = computed(() => {
  if (!content.value?.images) return []
  return content.value.images.map(item => ({
    title: item.image.alt || null,
    url: item.image.url
  }))
})

useHead(computed(() => ({
  title: content.value?._seo?.title ? asText(content.value._seo.title) : 'La Bête',
  meta: [
    { name: 'description', content: content.value?._seo?.description ? asText(content.value._seo.description) : '' }
  ]
})))
</script>
