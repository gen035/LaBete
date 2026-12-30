import { clearAnalyticsCookies } from '~/utils/analytics'

// Google Analytics: production only (the id is empty elsewhere), and only with the visitor's consent
// to performance cookies. `public/ga.js` holds the same id.
export default defineNuxtPlugin(() => {
  const { googleAnalyticsId } = useRuntimeConfig().public
  const consent = useCookie<boolean | null>('LABETE_PRIVACY_PERF', { readonly: true })
  if (!consent.value) {
    // Left from when the script loaded for everyone, whatever they had answered
    if (import.meta.client) clearAnalyticsCookies()
    return
  }
  if (!googleAnalyticsId) return

  useHead({
    script: [
      { src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`, async: true },
      { src: '/ga.js', async: true },
    ],
  })
})
