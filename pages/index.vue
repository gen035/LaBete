<template>
  <div class="home">
    <section class="home__slider container-fluid">
      <div class="container">
        <div class="row">
          <div class="col-md-8 col-sm-12">
            <Slider v-if="pageData?.slider" :data="pageData.slider" />
          </div>
          <div class="col-md-4 d-none d-md-block position-relative">
            <div class="home__text-box">
              <h1 class="home__title">{{ pageData?.content?.hero_title?.[0]?.text }}</h1>
              <p class="home__subtitle">{{ pageData?.content?.hero_subtitle?.[0]?.text }}</p>
              <a class="button-simple" :href="pageData?.hero_button?.url?.url" v-if="pageData?.hero_button">{{pageData?.hero_button?.text}}</a>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="container d-md-none">
      <div class="row">
        <div class="col-12 text-center pb-4">
          <h1 class="home__title--mobile">{{ pageData?.content?.hero_title?.[0]?.text }}</h1>
          <p class="home__subtitle--mobile">{{ pageData?.content?.hero_subtitle?.[0]?.text }}</p>
          <a class="d-inline-block button-simple" :href="pageData?.hero_button?.url?.url" v-if="pageData?.hero_button">{{pageData?.hero_button?.text}}</a>
        </div>
      </div>
    </section>
    <template v-for="(block, index) in pageData?.top_blocks" :key="index">
      <Block
        :block="block"
        :index="index"
        size="small"
        imageType="background"
      />
    </template>
    <section
      v-if="pageData?.cards && pageData?.cards.length > 0"
      class="py-5"
    >
      <div class="container">
        <div class="row align-items-center justify-content-center">
          <div
            v-for="(card, index) in pageData?.cards"
            class="col-6 col-md-4 home__link"
            :key="index"
          >
            <Card
              :card="card"
            />
          </div>
        </div>
      </div>
    </section>
    <template v-for="(block, index) in pageData?.blocks" :key="index">
      <Block
        :block="block"
        :index="index"
        imageType="background"
      />
    </template>
    <!--<section class="container home__images p-5">
      <div class="row align-items-center">
        <div class="col-md-6 home__image text-center p-4">
          <Media :image="pageData?.content?.image_1" />
        </div>
        <div class="col-md-6 home__image text-center p-4">
          <Media :image="pageData?.content?.image_2" />
        </div>
      </div>
      <div class="row">
        <div class="col-md-12 home__image text-center p-4">
          <Media :image="pageData?.content?.image_3" />
        </div>
      </div>
    </section>-->
    <client-only>
      <section v-if="productsResults && productsResults.length > 0" class="container py-4">
        <div class="row">
          <h1>{{$t('home.products.title')}}</h1>
        </div>
        <div class="row d-flex justify-content-center">
          <ProductCard v-for="(product, index) in productsResults" :product="product" :key="`${product.id}`"/>
        </div>
      </section>
    </client-only>
  </div>
</template>

<script setup lang="ts">
import { asText } from '@prismicio/client'
import type {
  ButtonDocument,
  CardDocument,
  HomePageBlockDocument,
  ResolvedHomePageBlockData,
  SeoDocument,
  SliderDocument,
} from '~/types/prismic'

defineI18nRoute({
  paths: {
    fr: '/',
    en: '/'
  }
})

const { $prismic } = useNuxtApp()
const { locale } = useI18n()
const productApi = useProductApi()

const { data: pageData } = useAsyncData(`home-${locale.value}`, async () => {
  try {
    const lang = `${locale.value}-ca`

    const homeDocs = await $prismic.client.getAllByType('home', { lang })
    const [home] = homeDocs
    if (!home) return null
    const content = home.data

    const [hero_button_doc, seo_doc] = await Promise.all([
      content.hero_button?.id ? $prismic.client.getByID<ButtonDocument>(content.hero_button.id, { lang: '*' }).catch(() => null) : null,
      content.seo?.id ? $prismic.client.getByID<SeoDocument>(content.seo.id, { lang: '*' }).catch(() => null) : null,
    ])

    const cards = await Promise.all(
      (content.cards || []).map(({ card }) =>
        card?.id ? $prismic.client.getByID<CardDocument>(card.id, { lang: '*' }).then(d => d?.data ?? null).catch(() => null) : null
      )
    )

    const blocks = await Promise.all(
      (content.blocks || []).map(({ block }) =>
        block?.id ? $prismic.client.getByID<HomePageBlockDocument>(block.id, { lang: '*' }).then(d => d?.data ?? null).catch(() => null) : null
      )
    )

    const sliderDoc = content.slider?.id ? await $prismic.client.getByID<SliderDocument>(content.slider.id, { lang: '*' }).catch(() => null) : null

    const top_blocks = await Promise.all(
      (content.top_blocks || []).map(async ({ top_block }) => {
        if (!top_block?.id) return null
        const item = await $prismic.client.getByID<HomePageBlockDocument>(top_block.id, { lang: '*' }).catch(() => null)
        if (!item) return null
        const resolved: ResolvedHomePageBlockData = { ...item.data }
        if (item.data.button?.id) {
          resolved.button = await $prismic.client.getByID<ButtonDocument>(item.data.button.id, { lang: '*' }).catch(() => null)
        }
        return resolved
      })
    )

    const result = {
      content,
      hero_button: hero_button_doc?.data ?? null,
      seo: seo_doc?.data ?? null,
      cards: cards.filter(card => card !== null),
      blocks: blocks.filter(block => block !== null),
      slider: sliderDoc?.data ?? null,
      top_blocks: top_blocks.filter(block => block !== null),
    }
    return result
  } catch (err) {
    console.error('[home] Failed to fetch Prismic data:', (err instanceof Error && err.message) || String(err))
    return null
  }
})

const { data: productsResults } = useAsyncData(`home-products-${locale.value}`, async () => {
  const res = await productApi.list({ limit: 4, sort: 'date_created desc', categories: 'featured' })
  return res?.results ?? []
})

useHead(computed(() => ({
  title: pageData.value?.seo ? asText(pageData.value.seo.title) : 'La Bête',
})))

// useSeoMeta needs per-key getters: a single computed() for the whole object emits no tags under unhead 3.
useSeoMeta({
  description: () => asText(pageData.value?.seo?.description) || undefined,
})
</script>
