// Nuxt swallows what `error.vue` or its layout throws while rendering an error (`nuxt-root.vue`), and sends a
// blank or partial page. Failing that render instead lets `server/error/handler.ts` answer with the static page.
export default defineNuxtPlugin({
  name: 'error-page',
  // A plugin that throws stops the ones after it: the hooks must be there before the Swell plugins run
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
