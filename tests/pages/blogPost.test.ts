import { NotFoundError, RepositoryNotFoundError } from '@prismicio/client'
import { renderToString } from '@vue/server-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createSSRApp, h, ref, Suspense } from 'vue'
import BlogPost from '~/pages/blog/[slug].vue'

const getByUID = vi.fn()
const post = {
  first_publication_date: '2026-01-02T00:00:00+0000',
  data: { title: [{ type: 'heading1', text: 'Un article', spans: [] }], content: [], image: {} },
}

beforeEach(() => {
  getByUID.mockReset()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('computed', computed)
  vi.stubGlobal('defineI18nRoute', () => {})
  vi.stubGlobal('useHead', () => {})
  vi.stubGlobal('useI18n', () => ({ locale: ref('fr') }))
  vi.stubGlobal('useRoute', () => ({ params: { slug: 'un-article' } }))
  vi.stubGlobal('useNuxtApp', () => ({ $prismic: { client: { getByUID } } }))
  vi.stubGlobal('useAsyncData', async (_key: string, handler: () => Promise<unknown>) => {
    try {
      return { data: ref(await handler()), error: ref() }
    } catch (error) {
      return { data: ref(), error: ref(error) }
    }
  })
  vi.stubGlobal('createError', (input: object) => Object.assign(new Error('nuxt'), input))
})

async function render() {
  const app = createSSRApp({ render: () => h(Suspense, null, { default: () => h(BlogPost) }) })
  app.component('Media', () => h('img'))
  app.config.warnHandler = () => {}
  let failure: unknown
  app.config.errorHandler = (error) => { failure = error }
  const html = await renderToString(app)
  if (failure) throw failure
  return html
}

describe('Blog post page', () => {
  it('renders the post once Prismic has answered', async () => {
    getByUID.mockResolvedValue(post)

    expect(await render()).toContain('<h1>Un article</h1>')
  })

  it('answers 404 for a post that does not exist', async () => {
    getByUID.mockRejectedValue(new NotFoundError('No documents were returned', 'https://x', undefined))

    await expect(render()).rejects.toMatchObject({ statusCode: 404, fatal: true })
  })

  it.each([
    ['the network fails', new TypeError('fetch failed')],
    ['the repository is not found', new RepositoryNotFoundError('not found', 'https://x', undefined)],
  ])('does not answer 404 when %s', async (_name, error) => {
    getByUID.mockRejectedValue(error)

    await expect(render()).rejects.toMatchObject({ statusCode: 502, fatal: true })
  })
})
