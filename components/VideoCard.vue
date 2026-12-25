<template>
  <article class="video-card">
    <div class="video-card__player">
      <div
        v-if="playing"
        class="video-card__embed"
        v-html="embedHtml"
      />
      <button
        v-else
        type="button"
        class="video-card__poster"
        :aria-label="`${$t('video.play')} – ${title}`"
        @click="playing = true"
      >
        <img
          v-if="video.video_link.thumbnail_url"
          class="video-card__thumbnail"
          :src="video.video_link.thumbnail_url"
          alt=""
          loading="lazy"
        />
        <span class="video-card__play" aria-hidden="true">
          <i class="fas fa-play"></i>
        </span>
      </button>
    </div>
    <time v-if="video.date" class="video-card__date" :datetime="video.date">{{ formattedDate }}</time>
    <h2 class="video-card__title">{{ title }}</h2>
  </article>
</template>

<script setup lang="ts">
import { asText } from '@prismicio/client'
import type { VideosPageData } from '~/types/prismic'

const props = defineProps<{
  // Prismic videos_page `videos` item: { video_title, date ("YYYY-MM-DD"), video_link (oEmbed) }
  video: VideosPageData['videos'][number]
}>()

const { locale } = useI18n()

// The provider's player (YouTube: ~1 MB of scripts) loads only after the visitor asks for it.
const playing = ref(false)

const title = computed(() => asText(props.video.video_title))

// oEmbed iframe sized to the 16:9 box, autoplaying since the visitor just clicked play.
const embedHtml = computed(() => (props.video.video_link.html || '')
  .replace(/width="[^"]*"/i, 'width="100%"')
  .replace(/height="[^"]*"/i, 'height="100%"')
  .replace(/src="([^"]+)"/i, (match, src) => `src="${src}${src.includes('?') ? '&' : '?'}autoplay=1"`))

// Prismic dates are calendar days; format them in UTC so no time zone shifts them to the day before.
// `?? 0` only satisfies the type: the template reads this when there is a date
const formattedDate = computed(() => new Date(props.video.date ?? 0).toLocaleDateString(locale.value === 'en' ? 'en-CA' : 'fr-CA', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC'
}))
</script>
