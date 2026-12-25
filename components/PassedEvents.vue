<template>
  <section v-if="visibleYears.length > 0" class="passed-events">
    <div class="container">
      <div class="row">
        <div class="col-lg-10 offset-lg-1">
          <h2 class="passed-events__title">{{ title }}</h2>
          <ul class="passed-events__years">
            <li v-for="item in visibleYears" :key="item.year">
              <button
                type="button"
                class="pill pill--light"
                :class="{ 'is-active': item.year === activeYear?.year }"
                :aria-pressed="item.year === activeYear?.year"
                data-track=""
                data-track-category="events-previous"
                data-track-action="click"
                :data-track-label="`Previous ${item.year}`"
                @click="selectedYear = item.year"
              >
                {{ item.year }}
              </button>
            </li>
          </ul>
          <ul class="passed-events__list">
            <li v-for="(event, index) in activeYear?.events" :key="index" class="passed-events__item">
              {{ event.name }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{
  title?: string
  // [{ year: '2026', events: [{ name }] }], any order
  years: { year: string, events: { name: string }[] }[]
}>(), {
  title: ''
})

// Most recent first; years without events are not offered.
const visibleYears = computed(() => props.years
  .filter(item => item.events.length > 0)
  .sort((a, b) => Number(b.year) - Number(a.year)))

const selectedYear = ref<string | null>(null)
const activeYear = computed(() => visibleYears.value.find(item => item.year === selectedYear.value) ?? visibleYears.value[0])
</script>
