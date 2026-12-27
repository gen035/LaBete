import { describe, expect, it, vi } from 'vitest'
import plugin from '~/plugins/error-page.server'

// Nuxt's auto-import is read as the plugin module loads: stubbed before the imports run
vi.hoisted(() => {
  vi.stubGlobal('defineNuxtPlugin', (definition: object) => definition)
})

type Handler = (error?: unknown) => void

// Runs the plugin on a render and returns the hooks it registered
function setup(ssrContext: { error?: boolean }) {
  const hooks = new Map<string, Handler>()
  const nuxtApp = { ssrContext, hook: (name: string, handler: Handler) => hooks.set(name, handler) }
  // The plugin only needs these two members of the Nuxt app
  const { setup: run } = plugin as unknown as { setup: (app: typeof nuxtApp) => void }
  run(nuxtApp)
  return hooks
}

describe('error page plugin', () => {
  it('fails the error render with what was thrown while rendering it', () => {
    const hooks = setup({ error: true })
    const crash = new Error('error.vue failed')

    hooks.get('vue:error')!(crash)

    expect(() => hooks.get('app:rendered')!()).toThrow(crash)
  })

  it('lets an error page that rendered through', () => {
    const hooks = setup({ error: true })

    expect(() => hooks.get('app:rendered')!()).not.toThrow()
  })

  it('leaves the render of any other page to Nuxt', () => {
    expect(setup({}).size).toBe(0)
  })
})
