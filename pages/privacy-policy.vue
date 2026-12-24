<template>
  <section class="content privacy-policy">
      <section class="container">
        <div class="row">
            <div
              v-html="content ? asHTML(content.title) : ''"
              class="col-md-12"
            />
        </div>
        <div class="row align-items-center justify-content-center">
          <div class="col-md-8" v-html="content ? asHTML(content.content) : ''" />
        </div>
      </section>
  </section>
</template>

<script setup lang="ts">
import { asText, asHTML } from '@prismicio/client'
import type { PageData, SeoData, SeoDocument } from '~/types/prismic'

defineI18nRoute({
  paths: {
    fr: '/politique-confidentialite',
    en: '/privacy-policy'
  }
})

const { $prismic } = useNuxtApp()
const { locale } = useI18n()

const { data: content } = useAsyncData(`privacy-policy-${locale.value}`, async () => {
  try {
    const doc = await $prismic.client.getByUID('page', 'privacy_policy', {
      lang: `${locale.value}-ca`
    })
    if (!doc) return null
    const contentData: PageData & { _seo?: SeoData | null } = doc.data
    if (contentData.seo && contentData.seo.id) {
      const seoDoc = await $prismic.client.getByID<SeoDocument>(contentData.seo.id, { lang: '*' }).catch(() => null)
      contentData._seo = seoDoc ? seoDoc.data : null
    }
    return contentData
  } catch (err) {
    console.error('Error fetching document:', err)
    return null
  }
})

useHead(computed(() => ({
  title: content.value?._seo?.title ? asText(content.value._seo.title) : 'La Bête',
})))

// useSeoMeta needs per-key getters: a single computed() for the whole object emits no tags under unhead 3.
useSeoMeta({
  description: () => asText(content.value?._seo?.description) || undefined,
})
</script>
