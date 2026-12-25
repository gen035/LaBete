<template>
  <client-only>
    <div class="product-card col-xl-2 col-lg-3 col-md-4 col-6" :id="product.id">
      <div role="button" :aria-label="product?.name" class="product-card__link" @click="goTo">
        <div v-if="product.sale && available" class="product-card__sale">{{$t('product.sale')}}</div>
        <div class="product-card__image">
          <v-lazy-image :src="productImageUrl(product.images?.[0]?.file?.url)" src-placeholder="/product_placeholder.jpg"/>
          <img v-if="$i18n.locale === 'fr'" src="~/assets/images/quebec_fr.png" class="product-card__badge" />
          <img v-if="$i18n.locale === 'en'" src="~/assets/images/quebec_en.png" class="product-card__badge" />
        </div>
        <div class="product-card__name">{{ product.name }}</div>
        <div v-if="!product.sale && available" class="product-card__price price">{{ formatPrice(Number(product.price)) }}</div>
        <div v-if="product.sale && available" class="product-card__price price price--sale">
          <span>{{ formatPrice(Number(product.price)) }}</span>
          <s v-if="product.orig_price != null" class="price__original">{{ formatPrice(product.orig_price) }}</s>
        </div>
        <div v-if="!available" class="product-card__price price price--sold">
          <span>{{$t('product.sold')}}</span>
        </div>
      </div>
      <AddToCart v-if="product.preview_only !== true" :product="product" />
    </div>
  </client-only>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import VLazyImage from 'v-lazy-image'
import { isInStock } from '~/utils/stock'
import { withSwellImageWidth } from '~/utils/swellImage'
import type { Product } from '~/types/swell'

const props = defineProps<{
  product: Product
}>()

const { locale } = useI18n()
const router = useRouter()
const formatPrice = usePriceFormat()

const available = computed(() => isInStock(props.product))

const productImageUrl = (url: string | undefined) => withSwellImageWidth(url, 400) || '/product_placeholder.jpg'

function goTo() {
  const pathPrefix = locale.value === 'en' ? '/en/products/product/' : '/produits/produit/'
  router.push(`${pathPrefix}${props.product.slug}`)
}
</script>
