import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref, useId, type App, type Ref } from 'vue'
import Newsletter from '~/components/Newsletter.vue'
import NewsletterModal from '~/components/NewsletterModal.vue'
import { useNewsletterPrompt } from '~/composables/useNewsletterPrompt'
import { useMainStore } from '~/stores/main'

const DAY = 24 * 60 * 60 * 1000
const apps: App[] = []

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2030-01-01T00:00:00Z') })
  setActivePinia(createPinia())
  const state = new Map<string, Ref>()
  vi.stubGlobal('useState', (key: string, init: () => unknown) => {
    if (!state.has(key)) state.set(key, ref(init()))
    return state.get(key)
  })
  vi.stubGlobal('useMainStore', useMainStore)
  vi.stubGlobal('useNewsletterPrompt', useNewsletterPrompt)
  vi.stubGlobal('useI18n', () => ({ locale: ref('fr') }))
  vi.stubGlobal('useId', useId)
})

afterEach(() => {
  for (const app of apps.splice(0)) app.unmount()
  document.body.innerHTML = ''
  document.cookie = 'labete_newsletter=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/'
  vi.useRealTimers()
})

// The popup and the footer form on one page, as in the default layout.
function mountPage() {
  const app = createApp({ render: () => [h(NewsletterModal), h('footer', [h(Newsletter)])] })
  app.component('Newsletter', Newsletter)
  app.config.globalProperties.$t = (key: string) => key
  const root = document.body.appendChild(document.createElement('div'))
  app.mount(root)
  apps.push(app)

  const popup = () => root.querySelector('.newsletter-modal')
  return {
    popup,
    closeButton: () => popup()!.querySelector<HTMLButtonElement>('button.dialog__close')!,
    // Returns false when the browser would not send the form.
    submit(scope: '.newsletter-modal' | 'footer', email = 'a@b.ca') {
      const form = root.querySelector<HTMLFormElement>(`${scope} form`)!
      form.querySelector<HTMLInputElement>('[name="ci_email"]')!.value = email
      // Stands in for the native submission, which only a valid form reaches.
      if (!form.checkValidity()) return false
      const event = new Event('submit', { cancelable: true })
      form.dispatchEvent(event)
      return !event.defaultPrevented
    },
  }
}

async function advance(ms: number) {
  await vi.advanceTimersByTimeAsync(ms)
  await nextTick()
}

const hasCookie = () => document.cookie.includes('labete_newsletter=')

// Whether the cookie is still there just before `days` have passed, and gone just after.
function lasts(days: number) {
  const start = Date.now()
  vi.setSystemTime(start + days * DAY - 60_000)
  const before = hasCookie()
  vi.setSystemTime(start + days * DAY + 60_000)
  return before && !hasCookie()
}

describe('Newsletter popup', () => {
  it('opens after ten seconds for a new visitor', async () => {
    const page = mountPage()

    await advance(9_999)
    expect(page.popup()).toBeNull()

    await advance(1)
    expect(page.popup()).not.toBeNull()
  })

  it.each(['.newsletter-modal', 'footer'] as const)('closes and stays away for a year after a signup in %s', async (scope) => {
    const page = mountPage()
    await advance(10_000)

    expect(page.submit(scope)).toBe(true)
    // The form must still be on the page when the submit event ends, or the browser drops the signup.
    await nextTick()
    expect(page.popup()).not.toBeNull()

    await advance(0)
    expect(page.popup()).toBeNull()
    expect(lasts(365)).toBe(true)
  })

  it('stays away for a day after a plain close', async () => {
    const page = mountPage()
    await advance(10_000)

    page.closeButton().click()
    await nextTick()

    expect(page.popup()).toBeNull()
    expect(lasts(1)).toBe(true)
  })

  it('keeps a year-long signup when a popup left open is closed afterwards', async () => {
    const page = mountPage()
    await advance(10_000)
    // Signup in another tab: this popup is still open.
    document.cookie = `labete_newsletter=true; Max-Age=${365 * DAY / 1000}; Path=/`

    page.closeButton().click()

    expect(lasts(365)).toBe(true)
  })

  it('stays open and sets no cookie for an invalid email', async () => {
    const page = mountPage()
    await advance(10_000)

    expect(page.submit('.newsletter-modal', 'not-an-email')).toBe(false)
    await advance(0)

    expect(page.popup()).not.toBeNull()
    expect(hasCookie()).toBe(false)
  })

  it('drops its timer when the visitor signs up in the footer first', async () => {
    const page = mountPage()

    page.submit('footer')
    await advance(0)

    expect(vi.getTimerCount()).toBe(0)
    await advance(20_000)
    expect(page.popup()).toBeNull()
  })

  it('does not open when another tab set the cookie while it was waiting', async () => {
    const page = mountPage()
    document.cookie = 'labete_newsletter=true; Path=/'

    await advance(10_000)

    expect(page.popup()).toBeNull()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('starts no timer for a visitor who already has the cookie', async () => {
    document.cookie = 'labete_newsletter=true; Path=/'

    const page = mountPage()

    expect(vi.getTimerCount()).toBe(0)
    await advance(20_000)
    expect(page.popup()).toBeNull()
  })
})
