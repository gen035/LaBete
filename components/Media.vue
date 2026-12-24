<template>
  <v-lazy-image v-if="lazy && image?.url" :src="image.url" :src-placeholder="placeholder === 'horizontal' ? '/product_placeholder_horizontal.jpg' : '/product_placeholder.jpg'" :alt="alt" :title="alt" :class="classes" :aria-hidden="ariaHidden"/>
  <img
    v-else-if="!lazy && image?.url"
    :src="image.url"
    :alt="alt"
    :title="alt"
    :class="classes"
    :aria-hidden="ariaHidden"
  />
</template>
<script setup lang="ts">
import { computed } from 'vue'
import VLazyImage from 'v-lazy-image'

const props = withDefaults(defineProps<{
  altProp?: string | null
  ariaHidden?: boolean
  image: { url?: string | null, alt?: string | null } | null | undefined
  classes?: string
  lazy?: boolean
  placeholder?: string
}>(), {
  ariaHidden: false,
  lazy: true,
  placeholder: 'vertical',
})

const alt = computed(() => props.image?.alt || props.altProp || 'labete')
</script>
