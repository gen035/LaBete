<template>
  <div
    :class="['event', isOdd]"
    :data-event="eventSlug">
    <div
      class="event__image"
      :style="`background-image: url('${event.image.url}')`">
      <a
        v-if="event.event_link.url"
        :href="event.event_link.url"
        :title="event.name[0].text"
        :alt="event.name[0].text"
        target="_blank"
      />
    </div>
    <div class="event__content d-flex align-items-center">
      <div>
        <div class="event__name">{{ event.name[0].text }}</div>
        <div v-if="event.city && event.city.length > 0" class="event__city">{{ event.city[0].text }}</div>
        <div v-if="event.venue && event.venue.length > 0" class="event__venue">{{ event.venue[0].text }}</div>
        <div class="event__desc" v-html="asHTML(event.description)"/>
        <div class="event__links">
          <div v-if="event.google_maps_link.url" class="event__link">
            <a
              :href="event.google_maps_link.url"
              :title="event.name[0].text"
              :alt="event.name[0].text"
              target="_blank"
              data-track=""
              data-track-category="events"
              data-track-action="click"
              :data-track-label="`${event.name[0].text}`"
            >
              <i class="fas fa-map-marker-alt"></i>
               {{ $t('event.map') }}
            </a>
          </div>
          <div v-if="event.event_link.url" class="event__link">
            <a
              :href="event.event_link.url"
              :title="`${event.name[0].text} Information`"
              :alt="`${event.name[0].text} Information`"
              target="_blank"
              data-track=""
              data-track-category="events"
              data-track-action="click"
              :data-track-label="`${event.name[0].text} Information`"
            >
              <i class="fas fa-info"></i>
                {{ $t('event.info') }}
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
  import { asHTML } from '@prismicio/client'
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
    data() {
      return {
        today: new Date()
      }
    },
    computed: {
      eventSlug() {
        return this.event.name[0].text
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
      },
      isOdd() {
        if (this.index % 2 === 1) {
          return 'flex-row-reverse';
        }
        return '';
      }
    }
  }
</script>
