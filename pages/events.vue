<template>
  <div class="events">
    <section class="container">
      <div v-if="content" class="row">
        <div class="col-lg-10 offset-lg-1">
          <h1>{{ content.title?.[0]?.text }}</h1>
          <div
              v-html="asHTML(content.content)"
              class="events__content"
          />
          <h2 class="events__heading">{{ content.title_upcoming?.[0]?.text }}</h2>
          <div v-if="upcomingEvents.length === 0" class="events__empty">
            <img class="events__empty-photo" src="/events/booth.jpg" alt="" width="800" height="784" />
            <div class="events__empty-body">
              <p class="events__empty-eyebrow">{{ $t('events.empty.eyebrow') }}</p>
              <h3 class="events__empty-title">{{ $t('events.empty.title') }}</h3>
              <p class="events__empty-text">{{ $t('events.empty.text') }}</p>
            </div>
          </div>
          <Event
            v-for="(event, index) in upcomingEvents"
            :key="index"
            :event="event"
            :index="index"
          />
        </div>
      </div>
    </section>
    <PassedEvents
      v-if="content"
      :title="content.title_passed?.[0]?.text"
      :years="passed"
    />
  </div>
</template>

<script setup lang="ts">
import { asText, asHTML } from '@prismicio/client'
import type { SeoDocument } from '~/types/prismic'
import { montrealToday } from '~/utils/eventDates'

defineI18nRoute({
  paths: {
    fr: '/evenements',
    en: '/events'
  }
})

const { $prismic } = useNuxtApp()
const { locale, tm, rt } = useI18n()

const { data } = useAsyncData(`events-${locale.value}`, async () => {
  try {
    const contentDocs = await $prismic.client.getAllByType('eventpage', { lang: `${locale.value}-ca` })
    const content = contentDocs[0]?.data ?? null

    const eventDocs = await $prismic.client.getAllByType('events', {
      lang: `${locale.value}-ca`,
      orderings: [{ field: 'my.events.start_date' }],
      pageSize: 100
    })
    const events = eventDocs.map(doc => doc.data)

    let seo = null
    if (content?.seo?.id) {
      const seoDoc = await $prismic.client.getByID<SeoDocument>(content.seo.id, { lang: '*' }).catch(() => null)
      seo = seoDoc?.data ?? null
    }

    return { content, events, seo }
  } catch (err) {
    console.error('[events] Failed to fetch Prismic data:', (err instanceof Error && err.message) || String(err))
    return { content: null, events: [], seo: null }
  }
})

const content = computed(() => data.value?.content ?? null)
const seo = computed(() => data.value?.seo ?? null)

// Computed (not watched) so the server renders the same lists the browser hydrates. Dates are Prismic
// calendar days ("YYYY-MM-DD") compared with today's date in Montreal, identical on server and client.
const today = montrealToday()
const events = computed(() => data.value?.events ?? [])

const upcomingEvents = computed(() => events.value.filter(event =>
  event.show_permanently === true || (event.end_date && event.end_date >= today)))

// Past years from the locale file, with Prismic events that have ended added to their year, most recent first.
const passed = computed(() => {
  // vue-i18n types `tm` as a generic message value, not the array it returns
  const passedList = (tm('passed_events') as { year: string, events: { name: string }[] }[]).map(item => ({
    year: rt(item.year),
    events: Array.isArray(item.events) ? item.events.map(e => ({ name: rt(e.name) })) : [],
  }))
  for (const event of events.value) {
    const endDate = event.end_date
    if (!endDate || endDate >= today) continue
    const year = passedList.find(item => Number(item.year) === Number(endDate.slice(0, 4)))
    year?.events.unshift({ name: event.name[0]?.text ?? '' })
  }
  return passedList
})

useHead(computed(() => ({
  title: seo.value?.title ? asText(seo.value.title) : 'La Bête',
  meta: [
    { name: 'description', content: seo.value?.description ? asText(seo.value.description) : '' }
  ]
})))
</script>
