import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useMainStore } from '~/stores/main'
import type { SettingsData } from '~/types/prismic'

describe('useMainStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('setCategories updates state', () => {
    const store = useMainStore()
    const cats = [{ slug: 'wine', name: 'Wine' }]
    store.setCategories(cats)
    expect(store.categories).toEqual(cats)
  })
  it('getCategories exposes all categories', () => {
    const store = useMainStore()
    const cats = [{ slug: 'wine', name: 'Wine' }]
    store.setCategories(cats)
    expect(store.getCategories).toEqual(cats)
  })

  it('setSettings updates state', () => {
    const store = useMainStore()
    const image = {}
    const link = { link_type: 'Any' } as const
    const settings: SettingsData = {
      header_logo: image,
      footer_logo: image,
      error_image: image,
      footer_copyright: [],
      promo: 'Free shipping',
      store_link: link,
      instagram_link: link,
      facebook_link: link,
      facebook_messenger_link: link,
      linkedin_link: link,
    }
    store.setSettings(settings)
    expect(store.settings).toEqual(settings)
  })

  it('setNewsletterOpened toggles newsletter.isOpened', () => {
    const store = useMainStore()
    store.setNewsletterOpened(true)
    expect(store.newsletter.isOpened).toBe(true)
  })
})
