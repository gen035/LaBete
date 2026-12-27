// Nuxt swallows what `error.vue` or its layout throws while rendering an error (`nuxt-root.vue`), and sends a
// blank or partial page. Failing that render instead lets `server/error/handler.ts` answer with the static page.
export default defineNuxtPlugin({
  name: 'error-page',
  // Registered early, so a failure in a later plugin's setup is covered too: during an error render Nuxt goes on
  // with the next plugins and renders, and what then throws in `error.vue` reaches these hooks
  enforce: 'pre',
  setup(nuxtApp) {
    // Production only, like the handler, and only while an error page renders
    if (import.meta.dev || !nuxtApp.ssrContext?.error) return

    let crash: unknown
    nuxtApp.hook('vue:error', (error) => { crash ??= error })
    nuxtApp.hook('app:rendered', () => {
      if (crash) throw crash
    })
  },
})
