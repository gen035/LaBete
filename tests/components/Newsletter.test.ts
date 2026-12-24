import { createSSRApp, h, ref, useId } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import Newsletter from '~/components/Newsletter.vue'
import { useNewsletterPrompt } from '~/composables/useNewsletterPrompt'
import { useMainStore } from '~/stores/main'

async function renderForms(locale: string, count = 1) {
  vi.stubGlobal('useI18n', () => ({ locale: ref(locale) }))
  vi.stubGlobal('useId', useId)
  setActivePinia(createPinia())
  vi.stubGlobal('useMainStore', useMainStore)
  vi.stubGlobal('useState', (_key: string, init: () => unknown) => ref(init()))
  vi.stubGlobal('useNewsletterPrompt', useNewsletterPrompt)

  const app = createSSRApp({ render: () => Array.from({ length: count }, () => h(Newsletter)) })
  app.config.globalProperties.$t = (key: string) => key
  const container = document.createElement('div')
  container.innerHTML = await renderToString(app)
  return container
}

describe('Newsletter signup form', () => {
  it.each(['fr', 'en'])('sends the %s_ca signup language', async (locale) => {
    const form = await renderForms(locale)

    expect(form.querySelector<HTMLInputElement>('[name="ci_language"]')?.value).toBe(`${locale}_ca`)
  })

  it('posts every Cyberimpact field', async () => {
    const form = await renderForms('fr')
    const names = [...form.querySelectorAll<HTMLInputElement>('input[name]')].map(input => input.name)

    expect(names).toEqual([
      'ci_email',
      'ci_verification',
      'ci_groups',
      'ci_account',
      'ci_language',
      'ci_sent_url',
      'ci_error_url',
      'ci_confirm_url',
    ])
  })

  it('keeps the values Cyberimpact needs to file the signup', async () => {
    const html = await renderForms('fr')
    const form = html.querySelector('form')!
    const field = (name: string) => form.querySelector<HTMLInputElement>(`[name="${name}"]`)!

    expect(form.getAttribute('action')).toBe('https://app.cyberimpact.com/optin')
    expect(form.getAttribute('method')).toBe('post')
    expect(form.getAttribute('target')).toBe('_blank')
    expect(field('ci_groups').value).toBe('6')
    expect(field('ci_account').value).toBe('910db7f6-7751-4942-41d3-c59a8ef52f8f')
    expect(['ci_sent_url', 'ci_error_url', 'ci_confirm_url'].map(name => field(name).value)).toEqual(['', '', ''])
    // Spam trap: humans never see it, so it must stay empty and hidden.
    expect(field('ci_verification').value).toBe('')
    expect(field('ci_verification').style.display).toBe('none')
  })

  it('gives each instance its own labelled email field', async () => {
    const forms = await renderForms('fr', 2)
    const ids = [...forms.querySelectorAll('[name="ci_email"]')].map(input => input.id)

    expect(new Set(ids).size).toBe(2)
    expect([...forms.querySelectorAll('label')].map(label => label.htmlFor)).toEqual(ids)
  })
})
