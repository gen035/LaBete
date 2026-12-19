<template>
  <nav v-if="categories.length > 0" class="categories-nav" :aria-label="$t('products.categories.text')">
    <ul class="categories-pills">
      <li>
        <NuxtLink class="categories-pill" :to="localePath('products')" exact-active-class="active">
          {{ $t('products.categories.all') }}
        </NuxtLink>
      </li>
      <li v-for="category in categories" :key="category.id">
        <NuxtLink class="categories-pill" :to="categoryPath(category)" active-class="active">
          {{ $t(`products.categories.${category.slug}`) }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<script>
import { useMainStore } from '~/stores/main'

export default {
  setup() {
    const mainStore = useMainStore()
    const localePath = useLocalePath()
    // 'featured' is a merchandising flag in Swell, not a browsable category.
    const categories = computed(() => (mainStore.getCategories || []).filter(category => category.slug !== 'featured'))
    const categoryPath = category => localePath({ name: 'products-category', params: { category: category.slug } })
    return { categories, categoryPath, localePath }
  }
}
</script>
