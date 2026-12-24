<template>
  <section class="content products">
    <section class="container-fluid">
      <div class="row">
        <div class="col-md-12">
          <h2 class="title-h2">{{ categoryTitle }}</h2>
        </div>
      </div>
      <div class="row" v-if="categoryDesc">
        <div
          v-html="categoryDesc"
          class="col-md-8 offset-md-2 text-center products__description"
        />
      </div>
      <div class="row">
        <div class="col-12 text-center">
          <CategoryPills />
        </div>
      </div>
      <template v-if="hasFetched">
        <div class="row">
          <NoProducts v-if="productsResults && productsResults.length === 0" />
          <ProductCard v-else v-for="(product, index) in productsResults" :product="product" :key="index"/>
        </div>
        <div v-if="count > 24" class="row">
          <div class="progress my-3 mx-auto">
            <div class="progress-bar" :style="{width: progress + '%'}"></div>
          </div>
          <div class="progress-text text-center my-2">
            {{ $t('products.progress', { current: productsResults.length, count: count }) }}
          </div>
        </div>
        <div v-if="products && (Number(products.page) < Number(products.page_count))" class="row">
          <CustomButton :text="$t('products.more')" @click="fetchProducts" icon="fa-plus" size="large" />
        </div>
      </template>
    </section>
  </section>
</template>

<script setup lang="ts">
import { asText } from '@prismicio/client'
import type { ProductsDocument, SeoDocument } from '~/types/prismic'
import type { Product, ProductListResponse } from '~/types/swell'

defineI18nRoute({
  paths: {
    fr: '/produits/[category]',
    en: '/products/[category]'
  }
})

const route = useRoute()
const { $prismic } = useNuxtApp()
const { locale } = useI18n()
const productApi = useProductApi()
const mainStore = useMainStore()

const categorySlug = computed(() => route.params.category)
const category = computed(() => (mainStore.categories || []).find(c => c.slug === categorySlug.value))
const categoryTitle = computed(() => category.value?.name ?? '')
const categoryDesc = computed(() => category.value?.description ?? '')

const { data: pageData } = useAsyncData(`products-category-${locale.value}-${categorySlug.value}`, async () => {
  try {
    const lang = `${locale.value}-ca`

    const response = await $prismic.client.getAllByType<ProductsDocument>('products', { lang })
    const content = response.at(-1)?.data

    if (!content) return null

    const seoDoc = content.seo?.id ? await $prismic.client.getByID<SeoDocument>(content.seo.id, { lang: '*' }).catch(() => null) : null
    const seo = seoDoc?.data ?? null

    return { content, seo }
  } catch (err) {
    console.error('[products-category] Failed to fetch Prismic data:', (err instanceof Error && err.message) || String(err))
    return null
  }
})

useHead(computed(() => {
  return {
    title: pageData.value?.seo ? `${asText(pageData.value.seo.title)} - ${categoryTitle.value}` : 'La Bête',
    meta: [
      { hid: 'description', name: 'description', content: pageData.value?.seo ? asText(pageData.value.seo.description) : '' }
    ]
  }
}))

const count = ref(0)
const products = ref<ProductListResponse | null>(null)
const productsResults = ref<Product[]>([])
const progress = ref(0)
const hasFetched = ref(false)

const setProgress = (amount: number, total: number) => {
  progress.value = (amount / total) * 100
}

const fetchProducts = async () => {
  products.value = await productApi.list({
    limit: 24,
    sort: 'date_created desc',
    categories: categorySlug.value,
    page: products.value && Number(products.value.page) + 1 || 1
  })

  if (products.value && products.value.results && products.value.results.length > 0) {
    const newProducts = products.value.results
    const uniqueProducts = [
      ...productsResults.value,
      ...newProducts.filter(product =>
        !productsResults.value.some(existingProduct => existingProduct.id === product.id)
      )
    ]
    productsResults.value = uniqueProducts
  }
  count.value = Number(products.value.count)
  setProgress(productsResults.value.length, count.value)
  hasFetched.value = true
}

onMounted(async () => {
  await fetchProducts()
})
</script>
