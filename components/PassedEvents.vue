<template>
  <li
    v-if="events.length > 0"
    class="passed-events__item"
    @click="toggle"
  >
    <div
      role="button"
      :aria-label="`Expand - ${year}`"
      class="passed-events__link"
      data-track=""
      data-track-category="events-previous"
      data-track-action="click"
      :data-track-label="`Previous ${year}`"
    >
      {{ year }}
      <i class="fa fa-chevron-down"></i>
    </div>
    <ul class="passed-events__submenu">
      <li
        v-for="(event, index) in events"
        :key="index"
      >
        {{ event.name }} <span v-if="event.city">({{event.city}})</span>
      </li>
    </ul>
  </li>
</template>
<script>
  export default {
    props: {
      year: {
        type: String,
        required: true,
        default: '0'
      },
      events: {
        type: Array,
        required: true,
        default: () => ({})
      }
    },
    methods: {
      toggle(e) {
        e.currentTarget.classList.toggle('is-open')
      }
    }
  }
</script>