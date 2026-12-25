import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, ref, type App } from 'vue'
import Card from '~/components/Card.vue'
import { useMainStore } from '~/stores/main'
import type { CardData } from '~/types/prismic'

const apps: App[] = []

beforeEach(() => setActivePinia(createPinia()))

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

function mountCard(locale: 'fr' | 'en', url: string | undefined, openModal = false) {
  vi.stubGlobal('useI18n', () => ({ locale: ref(locale) }))
  const card: CardData = {
    title: [{ type: 'heading2', text: 'Card title', spans: [] }],
    link: url ? { link_type: 'Web', url } : { link_type: 'Any' },
    image: {},
    image_mobile: {},
    open_modal: openModal,
  }
  const app = createApp(Card, { card })
  app.component('Media', () => h('img'))
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  apps.push(app)
  return root.querySelector('a')!
}

describe('Card', () => {
  it('links a French card to the last segment of its URL', () => {
    expect(mountCard('fr', 'http://www.la-bete.com/evenements').getAttribute('href')).toBe('/evenements')
  })

  it('keeps the English prefix on an English card', () => {
    expect(mountCard('en', 'https://la-bete.com/en/products').getAttribute('href')).toBe('/en/products')
  })

  it.each(['https://la-bete.com/en', 'https://la-bete.com/en/', '/en', 'https://la-bete.com'])(
    'links an English card pointing at %s to the English home page',
    (url) => {
      expect(mountCard('en', url).getAttribute('href')).toBe('/en/')
    },
  )

  it.each(['https://la-bete.com', 'https://la-bete.com/'])('links a French card pointing at %s to the home page', (url) => {
    expect(mountCard('fr', url).getAttribute('href')).toBe('/')
  })

  it.each([
    ['fr', 'https://la-bete.com/produits?couleur=noir#liste', '/produits?couleur=noir#liste'],
    ['en', 'https://la-bete.com/en?promo=1', '/en/?promo=1'],
    ['fr', 'https://la-bete.com/#infolettre', '/#infolettre'],
  ] as const)('keeps the query and anchor of a %s link to %s', (locale, url, href) => {
    expect(mountCard(locale, url).getAttribute('href')).toBe(href)
  })

  it('renders a card whose link cannot be parsed', () => {
    expect(mountCard('fr', 'http://').getAttribute('href')).toBe('/#')
  })

  it('opens the message popup instead of navigating when the card asks for it', () => {
    const link = mountCard('en', 'https://la-bete.com/en/products', true)
    expect(link.getAttribute('href')).toBe('javascript:void(0);')
    expect(useMainStore().messageOpened).toBe(false)
    link.click()
    expect(useMainStore().messageOpened).toBe(true)
  })

  it('still renders a card that has no link', () => {
    expect(mountCard('fr', undefined).getAttribute('href')).toBe('/#')
    expect(mountCard('en', undefined).getAttribute('href')).toBe('/en/#')
  })
})
