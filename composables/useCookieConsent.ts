import { useLanguagePreference } from '~/composables/useLanguagePreference'
import { clearAnalyticsCookies } from '~/utils/analytics'

// The visitor's cookie choices. Saving reloads the page: `plugins/analytics.ts` loads Google Analytics
// only on a page that starts with the performance cookie.
const YEAR = 365 * 24 * 60 * 60

export interface CookieChoices {
  performance: boolean // Google Analytics
  personalisation: boolean // language preference
  media: boolean // YouTube
}

export function useCookieConsent() {
  const { googleAnalyticsId } = useRuntimeConfig().public
  const { applyConsent: applyLanguageConsent } = useLanguagePreference()
  const seen = useCookie<boolean | null>('labete_cookie_seen', { maxAge: YEAR })
  const performance = useCookie<boolean | null>('LABETE_PRIVACY_PERF', { maxAge: YEAR })
  const personalisation = useCookie<boolean | null>('LABETE_PRIVACY_PERSO', { maxAge: YEAR })
  const media = useCookie<boolean | null>('LABETE_PRIVACY_MEDIA', { maxAge: YEAR })

  function save(choices: CookieChoices) {
    if (!choices.performance) {
      // Google's own switch: the running script would write its cookies again while the page unloads
      if (googleAnalyticsId) Object.assign(window, { [`ga-disable-${googleAnalyticsId}`]: true })
      clearAnalyticsCookies()
    }
    applyLanguageConsent(choices.personalisation)
    performance.value = choices.performance || null
    personalisation.value = choices.personalisation || null
    media.value = choices.media || null
    seen.value = true
    window.location.reload()
  }

  return {
    seen,
    choices: (): CookieChoices => ({
      performance: !!performance.value,
      personalisation: !!personalisation.value,
      media: !!media.value,
    }),
    save,
    acceptAll: () => save({ performance: true, personalisation: true, media: true }),
    refuseAll: () => save({ performance: false, personalisation: false, media: false }),
    mediaAllowed: computed(() => !!media.value),
    // From a video: no reload, it plays right away
    allowMedia: () => { media.value = true },
  }
}
