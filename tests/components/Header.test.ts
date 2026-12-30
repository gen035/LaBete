import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, type App, ref } from 'vue'
import { createMemoryHistory, createRouter, RouterLink } from 'vue-router'
import Header from '~/components/Header.vue'
import { useCartStore } from '~/stores/cart'

const apps: App[] = []

let switchPath: (code: string) => string

beforeEach(() => {
  setActivePinia(createPinia())
  switchPath = code => `/${code}/contact`
  vi.stubGlobal('useSwitchLocalePath', () => (code: string) => switchPath(code))
  vi.stubGlobal('useNavCurrent', () => () => undefined)
  vi.stubGlobal('useCookie', () => ref(null))
  vi.stubGlobal('useState', () => ref(null))
})

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  document.body.innerHTML = ''
})

async function mountHeader(locale: 'fr' | 'en' = 'fr') {
  vi.stubGlobal('useI18n', () => ({ tm: () => [], rt: String }))
  vi.stubGlobal('useLocalePath', () => (name: string, code: 'fr' | 'en' = locale) =>
    ({ fr: { index: '/', contact: '/contact' }, en: { index: '/en', contact: '/en/contact' } })[code][name as 'index'])

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:page(.*)*', component: { render: () => null } }],
  })
  router.push('/contact')
  await router.isReady()

  const app = createApp(Header)
  app.use(router)
  Object.assign(app.config.globalProperties, { $t: (key: string) => key })
  app.component('NuxtLink', RouterLink)
  app.component('MobileBar', () => h('div'))
  app.component('Media', () => h('img'))
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  apps.push(app)
  return { root }
}

describe('Header', () => {
  it.each([['fr', '/'], ['en', '/en']] as const)('links the logo to the %s home page', async (locale, href) => {
    const { root } = await mountHeader(locale)

    expect(root.querySelector('.header__logo-wrapper a')!.getAttribute('href')).toBe(href)
  })

  it.each([
    ['the translated page', (code: string) => `/${code}/contact`, ['/fr/contact', '/en/contact']],
    ['each home page when there is no translation', () => '', ['/', '/en']],
  ])('links the languages to %s', async (_case, path, hrefs) => {
    switchPath = path
    const { root } = await mountHeader()
    const languages = [...root.querySelectorAll('.top-bar__list a')].slice(1)

    expect(languages.map(link => link.getAttribute('href'))).toEqual(hrefs)
  })

  it('opens the cart from a button that holds focus, so the drawer can give it back', async () => {
    const { root } = await mountHeader()
    const button = root.querySelector<HTMLButtonElement>('button.header__cart')!

    button.click()

    expect(useCartStore().getCartOpened).toBe(true)
    expect(document.activeElement).toBe(button)
  })
})
