import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, ref, type Ref } from 'vue'
import { useCookieConsent } from '~/composables/useCookieConsent'
import { useLanguagePreference } from '~/composables/useLanguagePreference'

const reload = vi.fn()
let cookies: Record<string, Ref<unknown>>
let states: Record<string, Ref<unknown>>

const NAMES = ['_ga', '_ga_TEST', '_gallery', 'labete_language', 'labete_newsletter']

beforeEach(() => {
  cookies = {}
  states = {}
  reload.mockReset()
  vi.stubGlobal('computed', computed)
  vi.stubGlobal('useCookie', (name: string) => cookies[name] ??= ref(null))
  vi.stubGlobal('useState', (key: string, init: () => unknown) => states[key] ??= ref(init()))
  vi.stubGlobal('useRuntimeConfig', () => ({ public: { googleAnalyticsId: 'G-TEST' } }))
  vi.spyOn(window.location, 'reload').mockImplementation(reload)
  for (const name of NAMES) document.cookie = `${name}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/`
})

afterEach(() => {
  vi.restoreAllMocks()
  Reflect.deleteProperty(window, 'ga-disable-G-TEST')
})

const given = (values: Record<string, unknown>) => {
  for (const [name, value] of Object.entries(values)) cookies[name] = ref(value)
}
const values = () => Object.fromEntries(Object.entries(cookies).map(([name, cookie]) => [name, cookie.value]))

describe('useCookieConsent', () => {
  it('refuses everything: stops analytics, removes optional cookies and keeps the others', () => {
    given({ LABETE_PRIVACY_PERF: true, LABETE_PRIVACY_PERSO: true, LABETE_PRIVACY_MEDIA: true })
    for (const name of NAMES) document.cookie = `${name}=1; Path=/`
    useCookieConsent().refuseAll()

    expect(values()).toEqual({ labete_cookie_seen: true, LABETE_PRIVACY_PERF: null, LABETE_PRIVACY_PERSO: null, LABETE_PRIVACY_MEDIA: null })
    expect(document.cookie.split('; ').sort()).toEqual(['_gallery=1', 'labete_newsletter=1'])
    expect(window).toHaveProperty('ga-disable-G-TEST', true)
    expect(reload).toHaveBeenCalledOnce()
  })

  it('accepts everything and leaves the analytics cookies', () => {
    document.cookie = '_ga=1; Path=/'
    useCookieConsent().acceptAll()

    expect(values()).toEqual({ labete_cookie_seen: true, LABETE_PRIVACY_PERF: true, LABETE_PRIVACY_PERSO: true, LABETE_PRIVACY_MEDIA: true })
    expect(document.cookie).toBe('_ga=1')
    expect(window).not.toHaveProperty('ga-disable-G-TEST')
  })
})

describe('useLanguagePreference', () => {
  it('writes nothing without consent, then the language picked before it was given', () => {
    useLanguagePreference().choose('en')
    expect(document.cookie).toBe('')

    useCookieConsent().acceptAll()
    expect(document.cookie).toBe('labete_language=en')
  })

  it('does not take the language of the page for a choice', () => {
    useCookieConsent().acceptAll()
    expect(document.cookie).toBe('')
  })

  it('keeps the last language picked, wherever it was', () => {
    given({ LABETE_PRIVACY_PERSO: true })
    const header = useLanguagePreference()
    const menu = useLanguagePreference()
    header.choose('en')
    menu.choose('fr')
    header.choose('en')
    expect(document.cookie).toBe('labete_language=en')
  })
})
