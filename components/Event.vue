<template>
  <article
    :class="['event', { 'event--reverse': index % 2 === 1 }]"
    :data-event="eventSlug">
    <component
      :is="event.event_link.url ? 'a' : 'div'"
      class="event__media"
      v-bind="event.event_link.url ? { href: event.event_link.url, title: name, target: '_blank', rel: 'noopener' } : {}"
    >
      <img
        v-if="event.image?.url"
        class="event__image"
        :src="event.image.url"
        :alt="event.image.alt || name"
        width="1100"
        height="660"
        loading="lazy"
      />
    </component>
    <div class="event__body">
      <div v-if="isOngoing || city" class="event__meta">
        <span v-if="isOngoing" class="event__badge">{{ $t('event.ongoing') }}</span>
        <span v-if="city" class="event__city">{{ city }}</span>
      </div>
      <h3 class="event__name">{{ name }}</h3>
      <p v-if="venue" class="event__venue">{{ venue }}</p>
      <div class="event__desc" v-html="asHTML(event.description)"/>
      <div v-if="event.google_maps_link.url || event.event_link.url" class="event__links">
        <a
          v-if="event.google_maps_link.url"
          class="pill"
          :href="event.google_maps_link.url"
          :title="name"
          target="_blank"
          rel="noopener"
          data-track=""
          data-track-category="events"
          data-track-action="click"
          :data-track-label="name"
        >
          <i class="fas fa-map-marker-alt" aria-hidden="true"></i>
          {{ $t('event.map') }}
        </a>
        <a
          v-if="event.event_link.url"
          class="pill"
          :href="event.event_link.url"
          :title="`${name} Information`"
          target="_blank"
          rel="noopener"
          data-track=""
          data-track-category="events"
          data-track-action="click"
          :data-track-label="`${name} Information`"
        >
          <i class="fas fa-info" aria-hidden="true"></i>
          {{ $t('event.info') }}
        </a>
      </div>
    </div>
  </article>
</template>
<script>
  import { asHTML } from '@prismicio/client'
  import { isEventOngoing } from '~/utils/eventDates'
  export default {
    props: {
      event: {
        type: Object,
        required: true,
        default: () => ({})
      },
      index: {
        type: Number,
        required: true,
        default: 0
      }
    },
    setup() {
      return { asHTML }
    },
    computed: {
      name() {
        return this.event.name[0].text
      },
      city() {
        return this.event.city?.[0]?.text
      },
      venue() {
        return this.event.venue?.[0]?.text
      },
      isOngoing() {
        return isEventOngoing(this.event.start_date, this.event.end_date)
      },
      eventSlug() {
        return this.name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      }
    }
  }
</script>
