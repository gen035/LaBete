// @vitest-environment node
import { createApp, createError, eventHandler, toWebHandler, type H3Error } from 'h3'
import { describe, expect, it, vi } from 'vitest'
import errorHandler from '~/server/error/handler'
import { renderErrorPage } from '~/server/error/page'
import en from '~/locales/en'
import fr from '~/locales/fr'

type Helpers = Parameters<typeof errorHandler>[2]

// The handler logs what Nitro's would not: keep the test output quiet
vi.spyOn(console, 'error').mockImplementation(() => {})

// Runs the handler on a failed request. `passed` is the answer of the handlers that come after it.
async function request(error: Partial<H3Error>, path = '/', headers: Record<string, string> = { accept: 'text/html' }) {
  const app = createApp()
  app.use(eventHandler(async (event) => {
    const thrown = Object.assign(createError({ statusCode: error.statusCode, message: error.message }), error)
    const defaultHandler: Helpers['defaultHandler'] = () => ({
      status: thrown.statusCode,
      statusText: 'Server Error',
      headers: { 'content-type': 'application/json', 'x-content-type-options': 'nosniff' },
      body: {},
    })
    event.node.res.setHeader('cache-control', 'public, max-age=600')
    await errorHandler(thrown, event, { defaultHandler })
    // What comes next in Nitro is another error handler: it sees the headers this one left
    if (!event.handled) return 'passed'
  }))
  const response = await toWebHandler(app)(new Request(`http://localhost${path}`, { headers }))
  return { status: response.status, headers: response.headers, body: await response.text() }
}

describe('static server error page', () => {
  it('shows the status and both languages, each with a home link', () => {
    const html = renderErrorPage(502)

    expect(html).toContain('<p class="status">502</p>')
    for (const [lang, { error }, href] of [['fr-CA', fr, '/'], ['en-CA', en, '/en']] as const) {
      const block = html.split(`<div lang="${lang}">`)[1]?.split('</div>')[0]
      expect(block).toContain(error.title)
      expect(block).toContain(error.text)
      expect(block).toContain(`<a href="${href}">${error.home}</a>`)
    }
  })

  it('answers a server error with uncacheable HTML that reveals nothing about it', async () => {
    const response = await request(
      { statusCode: 502, message: 'token abc123 rejected', stack: 'at secretFile.ts:1' },
      '/produits/private?session=xyz',
    )

    expect(response.status).toBe(502)
    expect(response.headers.get('content-type')).toContain('text/html')
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.body).toBe(renderErrorPage(502))
  })

  it('logs an error that the default handler would not', async () => {
    const log = vi.mocked(console.error)

    await request({ statusCode: 500, message: 'plugin failed' })

    expect(log).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ message: 'plugin failed' }))
  })

  it('answers a request that states no preference with the page', async () => {
    const response = await request({ statusCode: 500 }, '/', {})

    expect(response.body).toBe(renderErrorPage(500))
  })

  it('leaves a 404 to the next handler', async () => {
    expect((await request({ statusCode: 404 }, '/nope')).body).toBe('passed')
  })

  it.each([
    ['a JSON client', '/', { accept: 'application/json' }],
    ['curl', '/', { 'user-agent': 'curl/8.7.1', 'accept': '*/*' }],
    ['a fetch from the page', '/', { 'sec-fetch-mode': 'cors' }],
    ['an API route', '/api/products', { accept: '*/*' }],
    ['a JSON file', '/_payload.json', { accept: '*/*' }],
  ])('leaves %s to the next handler', async (_client, path, headers) => {
    const response = await request({ statusCode: 500 }, path, headers)

    expect(response.body).toBe('passed')
    expect(response.headers.get('cache-control')).toBe('no-store')
  })
})
