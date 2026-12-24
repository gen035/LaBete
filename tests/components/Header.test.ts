import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, type App } from 'vue'
import { createMemoryHistory, createRouter, RouterLink } from 'vue-router'
import Header from '~/components/Header.vue'
import { useCartStore } from '~/stores/cart'
import { useMainStore } from '~/stores/main'

const apps: App[] = []

beforeEach(() => {
  setActivePinia(createPinia())
  vi.stubGlobal('useMainStore', useMainStore)
  vi.stubGlobal('useCartStore', useCartStore)
  vi.stubGlobal('useSwitchLocalePath', () => (code: string) => `/${code}`)
})

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  document.body.innerHTML = ''
})

async function mountHeader(locale: 'fr' | 'en' = 'fr') {
  vi.stubGlobal('useI18n', () => ({ locale }))
  vi.stubGlobal('useLocalePath', () => (name: string) =>
    ({ fr: { index: '/', contact: '/contact' }, en: { index: '/en', contact: '/en/contact' } })[locale][name as 'index'])

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:page(.*)*', component: { render: () => null } }],
  })
  router.push('/contact')
  await router.isReady()

  const app = createApp(Header)
  app.use(router)
  Object.assign(app.config.globalProperties, { $t: (key: string) => key, $tm: () => [], $rt: String })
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

  it('opens the cart from a button that holds focus, so the drawer can give it back', async () => {
    const { root } = await mountHeader()
    const button = root.querySelector<HTMLButtonElement>('button.header__cart')!

    button.click()

    expect(useCartStore().getCartOpened).toBe(true)
    expect(document.activeElement).toBe(button)
  })
})
