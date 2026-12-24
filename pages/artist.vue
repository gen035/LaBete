<template>
  <section class="content artist">
    <div v-if="content" class="container">
      <div class="row">
        <div class="col-lg-10 offset-lg-1">
          <div class="artist__layout">
            <picture v-if="content.image?.url" class="artist__media">
              <!-- Phones get the landscape photo when there is one; one file is downloaded either way. -->
              <source
                v-if="content.mobile_image?.url"
                media="(max-width: 767.98px)"
                :srcset="content.mobile_image.url"
                :width="content.mobile_image.dimensions?.width"
                :height="content.mobile_image.dimensions?.height"
              />
              <img
                class="artist__portrait"
                :src="content.image.url"
                :alt="content.image.alt || name"
                :width="content.image.dimensions?.width"
                :height="content.image.dimensions?.height"
                fetchpriority="high"
              />
            </picture>
            <div class="artist__body">
              <p class="artist__eyebrow">{{ $t('artist.eyebrow') }}</p>
              <h1 class="artist__name">{{ name }}</h1>
              <p v-if="tagline" class="artist__tagline">{{ tagline }}</p>
              <div class="artist__text" v-html="asHTML(content.content)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { asText, asHTML } from '@prismicio/client'
import type { AboutData, SeoData, SeoDocument } from '~/types/prismic'

defineI18nRoute({
  paths: {
    fr: '/artiste',
    en: '/artist'
  }
})

const { $prismic } = useNuxtApp()
const { locale } = useI18n()

const { data: content } = useAsyncData(`artist-${locale.value}`, async () => {
  try {
    const docs = await $prismic.client.getAllByType('about', { lang: `${locale.value}-ca` })
    const [first] = docs
    if (!first) return null
    const doc: AboutData & { _seo?: SeoData | null } = first.data
    if (doc.seo?.id) {
      const seoDoc = await $prismic.client.getByID<SeoDocument>(doc.seo.id, { lang: '*' }).catch(() => null)
      doc._seo = seoDoc?.data ?? null
    }
    return doc
  } catch (err) {
    console.error('[artist] Failed to fetch Prismic data:', (err instanceof Error && err.message) || String(err))
    return null
  }
})

const name = computed(() => asText(content.value?.title ?? []))
const tagline = computed(() => asText(content.value?.subtitle ?? []))

useHead(computed(() => ({
  title: content.value?._seo?.title ? asText(content.value._seo.title) : 'La Bête',
  meta: [
    { name: 'description', content: content.value?._seo?.description ? asText(content.value._seo.description) : '' }
  ]
})))
</script>
