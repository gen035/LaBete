import { computed, createApp, h, ref, useId } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { describe, expect, it, vi } from 'vitest'
import Footer from '~/components/Footer.vue'
import SocialLinks from '~/components/SocialLinks.vue'
import en from '~/locales/en'
import fr from '~/locales/fr'

const settings = {
  footer_copyright: [{ text: '© La Bête' }],
  instagram_link: { url: 'https://instagram.test' },
  facebook_link: { url: 'https://facebook.test' },
  facebook_messenger_link: { url: '' },
  linkedin_link: { url: 'https://linkedin.test' },
}

const downloads = [{ url: 'https://cdn.test/press.zip', name: 'Press Kit', action: 'Download' }]

function footerApp(locale: 'fr' | 'en', storeSettings: object | null = settings, setCookiePreferencesModal = vi.fn()) {
  const messages = { fr, en }[locale]
  const translate = (key: string) =>
    key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages)

  vi.stubGlobal('computed', computed)
  vi.stubGlobal('useId', useId)
  vi.stubGlobal('useI18n', () => ({ t: translate, tm: translate, rt: (message: string) => message }))
  vi.stubGlobal('useLocalePath', () => (route: string) => `/${locale}/${route}`)
  vi.stubGlobal('useMainStore', () => ({ settings: storeSettings, setCookiePreferencesModal }))
  vi.stubGlobal('usePressKit', () => ({ data: ref(storeSettings ? downloads : []) }))

  const app = createApp(Footer)
  Object.assign(app.config.globalProperties, { $t: translate })
  app.component('NuxtLink', (props: { to: string }, { slots }) => h('a', { href: props.to }, slots.default?.()))
  app.component('SocialLinks', SocialLinks)
  app.component('Newsletter', () => h('form'))
  app.component('Media', () => h('img'))
  return app
}

async function renderFooter(locale: 'fr' | 'en', storeSettings?: object | null) {
  const container = document.createElement('div')
  container.innerHTML = await renderToString(footerApp(locale, storeSettings))
  return container
}

const links = (root: ParentNode, selector: string) =>
  [...root.querySelectorAll(selector)].map(link => [link.textContent?.trim(), link.getAttribute('href')])

describe('Footer', () => {
  it.each([
    ['fr', ['Boutique', 'Photos', 'Vidéos', 'Blogue'], ['La marque', 'La créatrice', 'Événements', 'Contact']],
    ['en', ['Buy', 'Photos', 'Videos', 'Blog'], ['The brand', 'The Creator', 'Events', 'Contact']],
  ] as const)('labels and localizes the %s page links', async (locale, discover, brand) => {
    const [first, second] = (await renderFooter(locale)).querySelectorAll('nav')
    const expected = (labels: readonly string[], routes: string[]) =>
      labels.map((label, index) => [label, `/${locale}/${routes[index]}`])

    expect(links(first!, 'a')).toEqual(expected(discover, ['products', 'creations', 'videos', 'blog']))
    expect(links(second!, 'a')).toEqual([
      ...expected(brand, ['brand', 'artist', 'events', 'contact']),
      ['Press Kit', 'https://cdn.test/press.zip'],
    ])
  })

  it('omits a social network that has no URL', async () => {
    const footer = await renderFooter('fr')

    expect(links(footer, 'a[target="_blank"]')).toEqual([
      ['Instagram', 'https://instagram.test'],
      ['Facebook', 'https://facebook.test'],
      ['LinkedIn', 'https://linkedin.test'],
    ])
  })

  it('opens the cookie preferences from the legal bar', () => {
    const openPreferences = vi.fn()
    const app = footerApp('fr', settings, openPreferences)
    const container = document.createElement('div')
    app.mount(container)

    container.querySelector<HTMLButtonElement>('.footer__policy button')!.click()
    app.unmount()

    expect(openPreferences).toHaveBeenCalledExactlyOnceWith(true)
  })

  it('keeps page and legal links when the CMS settings are unavailable', async () => {
    const footer = await renderFooter('fr', null)

    expect(footer.querySelectorAll('nav a')).toHaveLength(8)
    expect(links(footer, '.footer__policy a').map(([, href]) => href)).toEqual([
      '/fr/privacy-policy',
      '/fr/cookie-policy',
      '/fr/return',
    ])
    expect(footer.querySelector('.footer__policy button')?.getAttribute('type')).toBe('button')
    expect(footer.querySelector('a[target="_blank"]')).toBeNull()
  })
})
