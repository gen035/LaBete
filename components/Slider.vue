<template>
  <Carousel
    :wrap-around="data.infinite"
    :autoplay="data.autoplay ? data.autoplay_speed ?? 0 : 0"
    :pause-autoplay-on-hover="data.pause_on_hover"
    :items-to-show="data.slides_to_show || 1"
  >
    <Slide v-for="(item, index) in data.slides" :key="index">
      <Media :image="item.slide" :altProp="item.slide.alt" :ariaHidden="true" />
    </Slide>
    <template #addons>
      <Pagination v-if="data.dots" />
      <Navigation v-if="data.arrows" />
    </template>
  </Carousel>
</template>
<script setup lang="ts">
import type { Component } from 'vue'
import { Carousel, Slide, Pagination, Navigation as CarouselNavigation } from 'vue3-carousel'
import 'vue3-carousel/dist/carousel.css'
import type { SliderData } from '~/types/prismic'

// vue3-carousel types a required `class` prop on Navigation, which it neither declares nor needs
const Navigation = CarouselNavigation as Component

defineProps<{
  data: SliderData
}>()
</script>
