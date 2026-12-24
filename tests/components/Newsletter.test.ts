import { createSSRApp, h, ref, useId } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { describe, expect, it, vi } from 'vitest'
import Newsletter from '~/components/Newsletter.vue'

async function renderForms(locale: string, count = 1) {
  vi.stubGlobal('useI18n', () => ({ locale: ref(locale) }))
  vi.stubGlobal('useId', useId)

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

  it('gives each instance its own labelled email field', async () => {
    const forms = await renderForms('fr', 2)
    const ids = [...forms.querySelectorAll('[name="ci_email"]')].map(input => input.id)

    expect(new Set(ids).size).toBe(2)
    expect([...forms.querySelectorAll('label')].map(label => label.htmlFor)).toEqual(ids)
  })
})
