import { defineStore } from 'pinia'
import type { MessageModalData, NewsletterModalData, SettingsData } from '~/types/prismic'
import type { Category } from '~/types/swell'

export const useMainStore = defineStore('main', {
  state: () => ({
    categories:                   [] as Category[],
    cookieModalOpened:            true,
    cookiePreferencesModalOpened: false,
    error:                        null as unknown,
    newsletter: {
      data:     null as NewsletterModalData | null,
      isOpened: false,
    },
    messageOpened: false,
    message:       null as MessageModalData | null,
    navOpened:     false,
    settings:      null as SettingsData | null,
  }),

  actions: {
    setCategories(categories: Category[])        { this.categories = categories },
    setCookieModal(v: boolean)                   { this.cookieModalOpened = v },
    setCookiePreferencesModal(v: boolean)        { this.cookiePreferencesModalOpened = v },
    setError(error: unknown)                     { this.error = error },
    setMessageOpened(v: boolean)                 { this.messageOpened = v },
    setMessage(modal: MessageModalData)          { this.message = modal },
    setNavOpened(v: boolean)                     { this.navOpened = v },
    setNewsletterOpened(v: boolean)              { this.newsletter.isOpened = v },
    setNewsletterData(modal: NewsletterModalData) { this.newsletter.data = modal },
    setSettings(settings: SettingsData)          { this.settings = settings },
  },

  getters: {
    getCategories: (state) => state.categories,
  },
})
