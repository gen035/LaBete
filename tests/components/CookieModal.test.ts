import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, ref } from 'vue'
import { renderToString } from '@vue/server-renderer'
import CookieModal from '~/components/CookieModal.vue'

beforeEach(() => {
  setActivePinia(createPinia())
  vi.stubGlobal('useCookie', () => ref(null))
})

describe('CookieModal', () => {
  it('names each button by its own text', async () => {
    const app = createSSRApp(CookieModal)
    app.config.globalProperties.$t = (key: string) => key
    app.component('ClientOnly', (_props, { slots }) => slots.default?.())
    app.component('CustomButton', (props) => h('button', { 'aria-label': props['aria-label'] }, props.text as string))
    const root = document.createElement('div')
    root.innerHTML = await renderToString(app)

    expect([...root.querySelectorAll('button')].map(button => [button.textContent, button.getAttribute('aria-label')]))
      .toEqual([['cookie.accept', 'cookie.accept'], ['cookie.params', 'cookie.params']])
  })
})
