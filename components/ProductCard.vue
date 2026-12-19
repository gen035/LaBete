<template>
  <client-only>
    <div class="product-card col-xl-2 col-lg-3 col-md-4 col-6" :id="product.id">
      <div role="button" :aria-label="product?.name" class="product-card__link" @click="goTo">
        <div v-if="product.sale && this.in_stock" class="product-card__sale">{{$t('product.sale')}}</div>
        <div class="product-card__image">
          <v-lazy-image :src="productImageUrl(product.images?.[0]?.file?.url)" src-placeholder="/product_placeholder.jpg"/>
          <img v-if="$i18n.locale === 'fr'" src="~/assets/images/quebec_fr.png" class="product-card__badge" />
          <img v-if="$i18n.locale === 'en'" src="~/assets/images/quebec_en.png" class="product-card__badge" />
        </div>
        <div class="product-card__name">{{ product.name }}</div>
        <div v-if="!product.sale && this.in_stock" class="product-card__price price">{{ formatPrice(product.price) }}</div>
        <div v-if="product.sale && this.in_stock" class="product-card__price price price--sale">
          <span>{{ formatPrice(product.price) }}</span>
          <s v-if="product.orig_price != null" class="price__original">{{ formatPrice(product.orig_price) }}</s>
        </div>
        <div v-if="product.stock_status !== 'in_stock'" class="product-card__price price price--sold">
          <span>{{$t('product.sold')}}</span>
        </div>
      </div>
      <AddToCart v-if="product.preview_only !== true" :product="product" />
    </div>
  </client-only>
</template>
<script>
  import { withSwellImageWidth } from '~/utils/swellImage'
  import VLazyImage from 'v-lazy-image';

  export default {
    props: {
      product: {
        type: Object,
        required: true,
        default: () => ({})
      }
    },
    setup() {
      const { locale } = useI18n()
      const router = useRouter()
      const formatPrice = usePriceFormat()
      return { locale, router, formatPrice }
    },
    data() {
      return {
        in_stock: this.product.stock_level > 0
      }
    },
    methods: {
      productImageUrl(url) {
        return withSwellImageWidth(url, 400) || '/product_placeholder.jpg'
      },
      goTo() {
        const pathPrefix = this.locale === 'en' ? '/en/products/product/' : '/produits/produit/';
        this.router.push(`${pathPrefix}${this.product.slug}`);
      }
    },
    components: { VLazyImage }
  }
</script>
