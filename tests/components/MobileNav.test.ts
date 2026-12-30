import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, h, nextTick, onBeforeUnmount, onMounted, ref, watch, type App } from 'vue'
import { createMemoryHistory, createRouter, RouterLink, useRoute, type RouteLocationNormalizedLoaded } from 'vue-router'
import MobileBar from '~/components/MobileBar.vue'
import MobileNav from '~/components/MobileNav.vue'
import SocialLinks from '~/components/SocialLinks.vue'
import { useNavCurrent } from '~/composables/useNavCurrent'
import en from '~/locales/en'
import fr from '~/locales/fr'
import { useMainStore } from '~/stores/main'

const settings = {
  instagram_link: { url: 'https://instagram.test' },
  facebook_link: { url: 'https://facebook.test' },
  facebook_messenger_link: { url: '' },
  linkedin_link: { url: 'https://linkedin.test' },
}

const apps: App[] = []
let cart: { getCartProductsCount: number, setCartOpened: (opened: boolean) => void }
let now: number
let switchPath: (code: string) => string

beforeEach(() => {
  now = 1e12
  switchPath = code => `/${code}/brand`
  vi.spyOn(Date, 'now').mockImplementation(() => now)
  setActivePinia(createPinia())
  useMainStore().$patch({ settings })
  cart = { getCartProductsCount: 0, setCartOpened: vi.fn() }
  for (const [name, value] of Object.entries({ computed, ref, watch, onMounted, onBeforeUnmount, useRoute, useMainStore, useNavCurrent })) {
    vi.stubGlobal(name, value)
  }
  vi.stubGlobal('useCookie', () => ref(null))
  vi.stubGlobal('useState', () => ref(null))
  vi.stubGlobal('useCartStore', () => cart)
  vi.stubGlobal('useRouteBaseName', () => (route: RouteLocationNormalizedLoaded) => route.params.page)
})

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

async function mountNav(locale: 'fr' | 'en' = 'fr', path = `/${locale}/index`) {
  const messages = { fr, en }[locale]
  const translate = (key: string) =>
    key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages)
  vi.stubGlobal('useI18n', () => ({ locale: ref(locale), t: translate, tm: translate, rt: (message: string) => message }))
  vi.stubGlobal('useLocalePath', () => (name: string, code: string = locale) => `/${code}/${name}`)
  vi.stubGlobal('useSwitchLocalePath', () => (code: string) => switchPath(code))

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:locale/:page', component: { render: () => null } }],
  })
  router.push(path)
  await router.isReady()

  const app = createApp(MobileNav)
  app.use(router)
  Object.assign(app.config.globalProperties, { $t: translate })
  app.component('NuxtLink', RouterLink)
  app.component('MobileBar', MobileBar)
  app.component('SocialLinks', SocialLinks)
  app.component('Media', () => h('img'))
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  apps.push(app)

  const dialog = root.querySelector('dialog')!
  const open = async () => {
    useMainStore().setNavOpened(true)
    await nextTick()
    now++ // Vue drops a click made in the same millisecond as the render
  }
  return { dialog, open, router }
}

const links = (root: ParentNode, selector: string) =>
  [...root.querySelectorAll(selector)].map(link => [link.textContent?.trim(), link.getAttribute('href')])

describe('MobileNav', () => {
  it.each([
    ['fr', ['Accueil', 'Boutique', 'Photos', 'La marque', 'La créatrice', 'Événements', 'Vidéos', 'Blogue']],
    ['en', ['Home', 'Buy', 'Photos', 'The brand', 'The Creator', 'Events', 'Videos', 'Blog']],
  ] as const)('lists the %s pages in order with localized links', async (locale, labels) => {
    const { dialog } = await mountNav(locale)
    const routes = ['index', 'products', 'creations', 'brand', 'artist', 'events', 'videos', 'blog']

    expect(links(dialog, 'nav a')).toEqual(labels.map((label, index) => [label, `/${locale}/${routes[index]}`]))
  })

  it('marks only the current page', async () => {
    const { dialog } = await mountNav('fr', '/fr/brand')

    expect(links(dialog, 'nav a[aria-current]')).toEqual([['La marque', '/fr/brand']])
    expect(links(dialog, 'nav a[aria-current="page"]')).toEqual([['La marque', '/fr/brand']])
  })

  it.each([
    ['products-category', 'Boutique', '/fr/products'],
    ['products-product-slug', 'Boutique', '/fr/products'],
    ['blog-slug', 'Blogue', '/fr/blog'],
  ])('marks the section of %s, without calling it the current page', async (page, label, href) => {
    const { dialog } = await mountNav('fr', `/fr/${page}`)

    expect(links(dialog, 'nav a[aria-current]')).toEqual([[label, href]])
    expect(dialog.querySelector('nav a[aria-current]')!.getAttribute('aria-current')).toBe('true')
  })

  it.each([[0, false], [2, true]])('with %i products, shows the cart dot: %s', async (count, shown) => {
    cart.getCartProductsCount = count
    const { dialog } = await mountNav()

    expect(dialog.querySelector('.cart-badge')!.classList.contains('cart-badge--has-products')).toBe(shown)
  })

  it('closes the menu before opening the cart', async () => {
    const openedWithCart: boolean[] = []
    cart.setCartOpened = () => openedWithCart.push(useMainStore().navOpened)
    const { dialog, open } = await mountNav()
    await open()

    dialog.querySelector<HTMLButtonElement>('button[aria-label="Panier"]')!.click()
    await nextTick()

    expect(openedWithCart).toEqual([false])
    expect(dialog.open).toBe(false)
  })

  it('can be reopened after the browser closes the dialog itself (Escape)', async () => {
    const { dialog, open } = await mountNav()
    await open()

    dialog.close()
    await vi.waitFor(() => expect(useMainStore().navOpened).toBe(false))
    await open()

    expect(dialog.open).toBe(true)
  })

  it('ignores a close event that arrives after the menu has reopened', async () => {
    const { dialog, open } = await mountNav()
    await open()

    dialog.dispatchEvent(new Event('close'))
    await nextTick()

    expect(useMainStore().navOpened).toBe(true)
    expect(dialog.open).toBe(true)
  })

  it('closes on a link to the current page', async () => {
    const { dialog, open } = await mountNav('fr', '/fr/brand')
    await open()

    dialog.querySelector<HTMLAnchorElement>('a[href="/fr/brand"]')!.click()
    await nextTick()

    expect(dialog.open).toBe(false)
  })

  it('closes when the route changes without a click', async () => {
    const { dialog, open, router } = await mountNav()
    await open()

    await router.push('/fr/events')
    await nextTick()

    expect(dialog.open).toBe(false)
  })

  it.each([
    ['the translated page', (code: string) => `/${code}/brand`, ['/fr/brand', '/en/brand']],
    ['each home page when there is no translation', () => '', ['/fr/index', '/en/index']],
  ])('links the languages to %s', async (_case, path, hrefs) => {
    switchPath = path
    const { dialog } = await mountNav()

    expect(links(dialog, '.mobile-nav__language a').map(([, href]) => href)).toEqual(hrefs)
  })

  it('omits a social network that has no URL', async () => {
    const { dialog } = await mountNav()

    expect(links(dialog, 'a[target="_blank"]')).toEqual([
      ['Instagram', 'https://instagram.test'],
      ['Facebook', 'https://facebook.test'],
      ['LinkedIn', 'https://linkedin.test'],
    ])
  })
})
