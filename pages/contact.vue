<template>
  <section class="content contact">
    <template v-if="content">
      <div class="contact__main">
        <div class="container">
          <div class="row">
            <div class="col-lg-10 offset-lg-1">
              <div class="contact__layout">
                <div>
                  <h1 class="contact__title">{{ title }}</h1>
                  <p class="contact__intro">{{ $t('contact.intro') }}</p>
                  <ul class="contact__cards">
                    <li v-for="card in cards" :key="card.url">
                      <a
                        class="contact__card"
                        :href="card.url"
                        :target="card.external ? '_blank' : undefined"
                        :rel="card.external ? 'noopener' : undefined"
                        data-track=""
                        data-track-category="contact"
                        data-track-action="click"
                        :data-track-label="card.label.toLowerCase()"
                      >
                        <span class="contact__icon" aria-hidden="true"><i :class="['fa-solid', card.icon]" /></span>
                        <span class="contact__info">
                          <strong class="contact__label">{{ card.label }}</strong>
                          <span v-if="card.text" class="contact__value">{{ card.text }}</span>
                        </span>
                        <span class="contact__action">
                          {{ $t(`contact.actions.${card.channel}`) }}
                          <i class="fa-solid fa-arrow-right" aria-hidden="true" />
                        </span>
                        <i class="contact__chevron fa-solid fa-chevron-right" aria-hidden="true" />
                      </a>
                    </li>
                  </ul>
                </div>
                <div v-if="content.image?.url" class="contact__media">
                  <picture>
                    <!-- Below lg the photo sits under the cards: landscape crop; one file is downloaded either way. -->
                    <source
                      v-if="content.image_mobile?.url"
                      media="(max-width: 991.98px)"
                      :srcset="content.image_mobile.url"
                      :width="content.image_mobile.dimensions?.width"
                      :height="content.image_mobile.dimensions?.height"
                    />
                    <!--
                      Keep loading="lazy" before :src: on in-site navigation Vue sets src before the img is in
                      picture, and WebKit would download the portrait as well as the landscape source.
                    -->
                    <img
                      class="contact__photo"
                      loading="lazy"
                      :src="content.image.url"
                      :alt="content.image.alt || $t('contact.alt')"
                      :width="content.image.dimensions?.width"
                      :height="content.image.dimensions?.height"
                    />
                  </picture>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="contact__band">
        <div class="container">
          <div class="row">
            <div class="col-lg-10 offset-lg-1">
              <div class="contact__band-layout">
                <div>
                  <h2 class="contact__band-title">{{ $t('contact.events.title') }}</h2>
                  <p class="contact__band-text">{{ $t('contact.events.text') }}</p>
                </div>
                <NuxtLink class="button-simple contact__events-button" :to="localePath('events')">
                  {{ $t('contact.events.button') }}
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-if="downloads.length" class="contact__band contact__band--press">
        <div class="container">
          <div class="row">
            <div class="col-lg-10 offset-lg-1">
              <h2 class="contact__band-title">{{ $t('contact.press.title') }}</h2>
              <p class="contact__band-text">{{ $t('contact.press.text') }}</p>
              <ul class="contact__cards">
                <li v-for="file in downloads" :key="file.url">
                  <a
                    class="contact__card"
                    :href="file.url"
                    data-track=""
                    data-track-category="contact"
                    data-track-action="download"
                    :data-track-label="file.name.toLowerCase()"
                  >
                    <span class="contact__icon" aria-hidden="true"><i class="fa-solid fa-file-zipper" /></span>
                    <span class="contact__info">
                      <strong class="contact__label">{{ file.name }}</strong>
                    </span>
                    <span class="contact__action">
                      {{ file.action }}
                      <i class="fa-solid fa-download" aria-hidden="true" />
                    </span>
                    <i class="contact__chevron fa-solid fa-download" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { asText } from '@prismicio/client'
import type { ContactData, SeoDocument, WithSeo } from '~/types/prismic'
import { contactChannel, type ContactChannel } from '~/utils/contactChannel'
import { pressFiles } from '~/utils/pressFiles'

defineI18nRoute({
  paths: {
    fr: '/contact',
    en: '/contact'
  }
})

const { $prismic } = useNuxtApp()
const { locale } = useI18n()
const localePath = useLocalePath()

const { data: content } = useAsyncData(`contact-${locale.value}`, async () => {
  try {
    const docs = await $prismic.client.getAllByType('contact', { lang: `${locale.value}-ca` })
    const [first] = docs
    if (!first) return null
    const doc: WithSeo<ContactData> = first.data
    if (doc.seo?.id) {
      const seoDoc = await $prismic.client.getByID<SeoDocument>(doc.seo.id, { lang: '*' }).catch(() => null)
      doc._seo = seoDoc?.data ?? null
    }
    return doc
  } catch (err) {
    console.error('[contact] Failed to fetch Prismic data:', (err instanceof Error && err.message) || String(err))
    return null
  }
})

const icons: Record<ContactChannel, string> = {
  phone: 'fa-phone',
  email: 'fa-envelope',
  messenger: 'fa-message',
  facebook: 'fa-user-group',
  instagram: 'fa-camera',
  link: 'fa-link'
}

const title = computed(() => asText(content.value?.title ?? []))
const cards = computed(() => (content.value?.contact_items ?? [])
  .flatMap((item) => {
    const url = item.link?.url
    if (!url) return []
    const channel = contactChannel(url)
    return [{
      url,
      channel,
      icon: icons[channel],
      external: /^https?:/i.test(url),
      label: asText(item.label ?? []),
      text: asText(item.display_text ?? []) || asText(item.handle ?? [])
    }]
  }))

const downloads = computed(() => pressFiles(content.value?.documents))

useHead(computed(() => ({
  title: content.value?._seo?.title ? asText(content.value._seo.title) : 'La Bête',
  meta: [
    { name: 'description', content: content.value?._seo?.description ? asText(content.value._seo.description) : '' }
  ]
})))
</script>
