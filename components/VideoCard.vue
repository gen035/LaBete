<template>
  <article class="video-card">
    <div class="video-card__player">
      <div
        v-if="requested && mediaAllowed"
        class="video-card__embed"
        v-html="embedHtml"
      />
      <div v-else-if="requested" class="video-card__consent">
        <p :id="consentId" class="video-card__consent-text">{{ $t('video.consent') }}</p>
        <button
          ref="allowButton"
          type="button"
          class="button-simple button-simple--outline video-card__allow"
          :aria-describedby="consentId"
          @click="allowMedia"
        >
          {{ $t('video.allow') }}
        </button>
      </div>
      <button
        v-else
        type="button"
        class="video-card__poster"
        :aria-label="`${$t('video.play')} – ${title}`"
        @click="play"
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
import { focusWithRing } from '~/utils/focus'

const props = defineProps<{
  // Prismic videos_page `videos` item: { video_title, date ("YYYY-MM-DD"), video_link (oEmbed) }
  video: VideosPageData['videos'][number]
}>()

const { locale } = useI18n()

// The provider's player (YouTube: ~1 MB of scripts, and its own cookies) loads only after the visitor asks
// for it, and has accepted media cookies.
const { mediaAllowed, allowMedia } = useCookieConsent()
const requested = ref(false)
const consentId = useId()
const allowButton = ref<HTMLButtonElement>()

async function play(event: MouseEvent) {
  requested.value = true
  await nextTick()
  // The poster had the focus and is gone
  if (allowButton.value) focusWithRing(allowButton.value, event.detail === 0)
}

const title = computed(() => asText(props.video.video_title))

// oEmbed iframe sized to the 16:9 box, autoplaying since the visitor just clicked play.
// On YouTube's domain without tracking cookies.
const embedHtml = computed(() => (props.video.video_link.html || '')
  .replace('//www.youtube.com/embed/', '//www.youtube-nocookie.com/embed/')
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
