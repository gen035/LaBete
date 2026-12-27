<template>
  <section v-if="product" class="content product">
      <section class="container-lg">
        <a :href="productsPath" class="product__back" @click.prevent="goBack">
          <i class="fas fa-arrow-left" aria-hidden="true" />
          {{ $t('product.back') }}
        </a>
        <div class="row">
          <div class="col-md-6 col-lg-5 product__gallery">
            <Carousel v-if="product.images && product.images.length > 0" :wrap-around="true" :items-to-show="1" :style="{ '--gallery-ratio': galleryRatio }">
              <Slide v-for="(image, index) in product.images" :key="index">
                <!-- First photo is the LCP element: server-render it and fetch it first instead of lazy-loading a placeholder. -->
                <img v-if="index === 0" :src="imageSrc(image.file?.url)" :srcset="imageSrcset(image.file?.url)" :sizes="IMAGE_SIZES" :alt="`${product.name} - ${index}`" fetchpriority="high"/>
                <v-lazy-image v-else :src="imageSrc(image.file?.url)" :srcset="imageSrcset(image.file?.url)" :sizes="IMAGE_SIZES" :alt="`${product.name} - ${index}`" src-placeholder="/product_placeholder.jpg"/>
              </Slide>
              <template v-if="product.images.length > 1" #addons>
                <!-- @vue-expect-error vue3-carousel types require a `class` prop, which is only an optional attribute -->
                <Navigation />
                <Pagination />
              </template>
            </Carousel>
            <img v-if="$i18n.locale === 'fr'" src="~/assets/images/quebec_fr.png" class="product__badge" />
            <img v-if="$i18n.locale === 'en'" src="~/assets/images/quebec_en.png" class="product__badge" />
          </div>
          <div class="col-md-6 offset-lg-1 product__detail d-lg-flex flex-lg-column">
            <div v-if="!available" class="mb-2 product__price price price--sold">
              <span>{{$t('product.sold')}}</span>
            </div>
            <h1 class="product__title">{{product.name}}</h1>
            <div class="product__description order-lg-2" v-html="product.description" />
            <div v-if="available" class="product__buy order-lg-1">
              <div v-if="!product.sale" class="product__price price">{{ formatPrice(Number(product.price)) }}</div>
              <div v-else class="product__price price price--sale">
                <span>{{ formatPrice(Number(product.price)) }}</span>
                <s v-if="product.orig_price != null" class="price__original">{{ formatPrice(product.orig_price) }}</s>
              </div>
              <AddToCart v-if="product.preview_only !== true" :product="product" />
            </div>
          </div>
        </div>
        <div class="row" v-if="getProductRecommended && getProductRecommended.length > 0">
          <div class="col-md-12"><h2 class="title-h1">{{ $t('product.recommended') }}</h2></div>
          <div class="row d-flex justify-content-center">
            <ProductCard v-for="(upsell, index) in getProductRecommended" :product="upsell" :key="index"/>
          </div>
        </div>
      </section>
  </section>
</template>

<script setup lang="ts">
import { Carousel, Slide, Pagination, Navigation } from 'vue3-carousel'
import { isInStock } from '~/utils/stock'
import { withSwellImageWidth } from '~/utils/swellImage'
import { productDescription, productImageUrls, productJsonLd, productTitle } from '~/utils/productSeo'
import VLazyImage from 'v-lazy-image'
import 'vue3-carousel/dist/carousel.css'

// Rendered gallery width: col-lg-5 in container-lg at lg/xl/xxl, col-md-6 / full width below. Swell originals top out around 1000px wide.
const IMAGE_SIZES = '(min-width: 1400px) 526px, (min-width: 1200px) 451px, (min-width: 992px) 376px, (min-width: 768px) calc(50vw - 24px), calc(100vw - 24px)'
// An image without a URL shows the placeholder
const imageSrc = (url: string | undefined) => withSwellImageWidth(url, 750) ?? '/product_placeholder.jpg'
const imageSrcset = (url: string | undefined) =>
  url ? `${withSwellImageWidth(url, 750)} 750w, ${withSwellImageWidth(url, 1000)} 1000w` : undefined

defineI18nRoute({
  paths: {
    fr: '/produits/produit/[slug]',
    en: '/products/product/[slug]'
  }
})

const route = useRoute()
const router = useRouter()
const { locale } = useI18n()
const productsPath = useLocalePath()('products')

// Return to wherever the visitor came from (category, filters, scroll position). On a direct
// landing there is no in-app history entry, so fall back to the products list rather than leave the site.
function goBack() {
  if (router.options.history.state.back) router.back()
  else router.push(productsPath)
}

const formatPrice = usePriceFormat()
const productApi = useProductApi()
const productStore = useProductStore()

const errorMessage = (err: unknown) => (err instanceof Error && err.message) || String(err)

const { data: product, error } = await useAsyncData(`product-${locale.value}-${route.params.slug}`, async (nuxtApp) => {
  let p
  try {
    p = await productApi.get(String(route.params.slug), {
      expand: ['cross_sells', 'up_sells']
    })
  } catch (err) {
    console.error('[product] Failed to fetch product:', errorMessage(err))
    throw err
  }

  // Swell answers an unknown slug with no product rather than an error
  if (!p) return null

  const upSells = Array.isArray(p.up_sells)
    ? p.up_sells.filter(item =>
      typeof item === 'object' && item !== null && !Array.isArray(item),
    )
    : []
  try {
    // The store action calls composables; the await above dropped the Nuxt context on SSR.
    await nuxtApp.runWithContext(() => productStore.fetchProductsBySlugs(upSells))
  } catch (err) {
    // The product loaded: show it without recommendations, not those of a previous product
    console.error('[product] Failed to fetch related products:', errorMessage(err))
    productStore.setRecommended(null)
  }

  return p
})

// A failure is not a 404: search engines would drop a product that is still sold
if (error.value) throw createError({ statusCode: 502, statusMessage: 'Product unavailable', fatal: true })
if (!product.value) throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })

const available = computed(() => !!product.value && isInStock(product.value))

// Every slide gets the shape of the product's tallest photo (product shots are 3:4, model shots 2:3),
// so the gallery doesn't jump in height or recentre between photos. Swell stores the original dimensions.
const galleryRatio = computed(() => {
  const ratios = (product.value?.images ?? [])
    .map(image => image?.file?.width && image?.file?.height ? image.file.width / image.file.height : 0)
    .filter(ratio => ratio > 0)
  return ratios.length ? Math.min(...ratios) : undefined
})

const requestUrl = useRequestURL()
const pageUrl = `${requestUrl.origin}${route.path}`
const seoTitle = computed(() => product.value ? productTitle(product.value) : undefined)
const seoDescription = computed(() => product.value ? productDescription(product.value) : undefined)

useHead(computed(() => ({
  title: seoTitle.value ?? 'La Bête',
  script: product.value
    ? [{ key: 'product-jsonld', type: 'application/ld+json', innerHTML: productJsonLd(product.value, pageUrl) }]
    : [],
})))

// useSeoMeta needs per-key getters: a single computed() for the whole object emits no tags under unhead 3.
useSeoMeta({
  description: () => seoDescription.value,
  ogTitle: () => seoTitle.value,
  ogDescription: () => seoDescription.value,
  ogImage: () => product.value ? productImageUrls(product.value)[0] : undefined,
  ogUrl: pageUrl,
  ogType: 'website',
  ogSiteName: 'La Bête',
  twitterCard: 'summary_large_image',
})

const getProductRecommended = computed(() => productStore.getProductRecommended)
</script>
