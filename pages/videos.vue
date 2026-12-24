<template>
  <section class="content videos">
    <section v-if="content" class="container">
      <div class="row">
        <div class="col-lg-10 offset-lg-1">
          <div v-html="asHTML(content.title)" />
          <div v-html="asHTML(content.content)" class="videos__intro" />
          <div class="videos__grid">
            <VideoCard
              v-for="(video, index) in videosWithEmbed"
              :key="video.video_link.embed_url || index"
              :video="video"
            />
          </div>
        </div>
      </div>
    </section>
  </section>
</template>

<script setup lang="ts">
import { asText, asHTML } from '@prismicio/client'
import type { SeoData, SeoDocument, VideosPageData } from '~/types/prismic'

defineI18nRoute({
  paths: {
    fr: '/videos',
    en: '/videos'
  }
})

const { $prismic } = useNuxtApp()
const { locale } = useI18n()

const { data: content } = useAsyncData(`videos-${locale.value}`, async () => {
  try {
    const docs = await $prismic.client.getAllByType('videos_page', { lang: `${locale.value}-ca` })
    const [first] = docs
    if (!first) return null
    const doc: VideosPageData & { _seo?: SeoData | null } = first.data
    if (doc.seo?.id) {
      const seoDoc = await $prismic.client.getByID<SeoDocument>(doc.seo.id, { lang: '*' }).catch(() => null)
      doc._seo = seoDoc?.data ?? null
    }
    return doc
  } catch (err) {
    console.error('[videos] Failed to fetch Prismic data:', (err instanceof Error && err.message) || String(err))
    return null
  }
})

const videosWithEmbed = computed(() => (content.value?.videos ?? []).filter(video => video.video_link?.html))

useHead(computed(() => ({
  title: content.value?._seo?.title ? asText(content.value._seo.title) : 'La Bête',
  meta: [
    { name: 'description', content: content.value?._seo?.description ? asText(content.value._seo.description) : '' }
  ]
})))
</script>
