import { afterEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, h, ref } from 'vue'
import ErrorPage from '~/error.vue'

afterEach(() => {
  window.history.pushState({}, '', '/')
  vi.unstubAllGlobals()
})

describe('Error page', () => {
  it.each([
    ['/blogue/inconnu', '/'],
    ['/entrevue', '/'],
    ['/en', '/en'],
    ['/en/blog/unknown', '/en'],
  ])('sends the home button from %s to %s', (from, home) => {
    const clearError = vi.fn()
    vi.stubGlobal('clearError', clearError)
    vi.stubGlobal('useMainStore', () => ({ settings: null }))
    vi.stubGlobal('computed', computed)
    vi.stubGlobal('useHead', () => {})
    vi.stubGlobal('useLocaleHead', () => ref({ htmlAttrs: {} }))
    window.history.pushState({}, '', from)
    const app = createApp(ErrorPage)
    app.config.globalProperties.$t = (key: string) => key
    app.component('Media', () => h('img'))
    const root = document.createElement('div')
    app.mount(root)

    root.querySelector('button')!.click()

    expect(clearError.mock.calls).toEqual([[{ redirect: home }]])
    app.unmount()
  })
})
