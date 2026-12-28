import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { computed, createApp, h, ref, type App, type Component } from 'vue'
import ErrorPage from '~/error.vue'
import DefaultLayout from '~/layouts/default.vue'
import { useCartStore } from '~/stores/cart'

const apps: App[] = []
let ssrContext: { url: string } | undefined

const setNavOpened = vi.fn()

beforeEach(() => {
  setActivePinia(createPinia())
  setNavOpened.mockClear()
  ssrContext = undefined
  vi.stubGlobal('useNuxtApp', () => ({ ssrContext }))
  vi.stubGlobal('useMainStore', () => ({ settings: null, setNavOpened }))
  vi.stubGlobal('useI18n', () => ({ t: (key: string) => key }))
  vi.stubGlobal('useLocalePath', () => (name: string) => `/localized/${name}`)
  vi.stubGlobal('useHead', () => {})
  vi.stubGlobal('useLocaleHead', () => ref({ htmlAttrs: {} }))
})

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  window.history.pushState({}, '', '/')
  vi.unstubAllGlobals()
})

function mount(component: Component, props: Record<string, unknown> = {}) {
  const app = createApp(component, props)
  app.config.globalProperties.$t = (key: string) => key
  app.config.globalProperties.$route = { name: undefined } as never
  app.component('NuxtLayout', (_props, { slots }) => h('div', { class: 'layout' }, slots.default?.()))
  app.component('NuxtLink', (link: { to: string }, { slots }) => h('a', { href: link.to }, slots.default?.()))
  for (const name of ['Header', 'Cart', 'Notification', 'PageLoader', 'MobileNav', 'NewsletterModal', 'CookieModal', 'CookiePreferencesModal', 'MessageModal', 'Footer']) {
    app.component(name, () => h('div', { 'data-component': name }))
  }
  const root = document.createElement('div')
  app.mount(root)
  apps.push(app)
  return root
}

const hrefs = (root: ParentNode) => [...root.querySelectorAll('a')].map(link => link.getAttribute('href'))

describe('Error page', () => {
  it('shows a 404 inside the site layout, with links to other pages', () => {
    const root = mount(ErrorPage, { error: { statusCode: 404 } })

    expect(root.querySelector('.layout h1')!.textContent).toBe('error.notFound.title')
    expect(hrefs(root)).toEqual(['index', 'products', 'products', 'events', 'artist', 'contact'].map(name => `/localized/${name}`))
  })

  it('shows any other error without the layout, with only a home link', () => {
    const root = mount(ErrorPage, { error: { statusCode: 500 } })

    expect(root.querySelector('.layout')).toBeNull()
    expect(root.querySelector('h1')!.textContent).toBe('error.title')
    expect(hrefs(root)).toEqual(['/'])
  })

  it('leaves the cart and menu closed for the next page', () => {
    mount(ErrorPage, { error: { statusCode: 404 } })
    useCartStore().setCartOpened(true)

    apps.pop()!.unmount()

    expect(useCartStore().getCartOpened).toBe(false)
    expect(setNavOpened).toHaveBeenLastCalledWith(false)
  })

  it.each([
    ['/blogue/inconnu', '/'],
    ['/entrevue', '/'],
    ['/en', '/en'],
    ['/en?ref=mail', '/en'],
    ['/en/blog/unknown', '/en'],
  ])('links home from %s to %s, in the browser and on the server', (from, home) => {
    window.history.pushState({}, '', from)
    expect(hrefs(mount(ErrorPage, { error: { statusCode: 500 } }))).toEqual([home])

    window.history.pushState({}, '', '/__nuxt_error')
    ssrContext = { url: from }
    expect(hrefs(mount(ErrorPage, { error: { statusCode: 500 } }))).toEqual([home])
  })
})

describe('Default layout', () => {
  it.each([[undefined, 1], [{ statusCode: 404 }, 0]])('with error %o, renders %i of each popup', (error, count) => {
    vi.stubGlobal('useError', () => ref(error))
    const root = mount(DefaultLayout)

    expect(root.querySelectorAll('[data-component="NewsletterModal"]')).toHaveLength(count)
    expect(root.querySelectorAll('[data-component="MessageModal"]')).toHaveLength(count)
  })
})
