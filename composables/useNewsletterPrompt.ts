// Owns the `labete_newsletter` cookie, which keeps the newsletter popup away. Any value counts.
// Read and written through `document.cookie` rather than `useCookie`: its lifetime depends on why it is written,
// and the popup timer must see what another tab has just set.
const NAME = 'labete_newsletter'
const DAY = 24 * 60 * 60

export function useNewsletterPrompt() {
  const mainStore = useMainStore()
  // Tells a pending popup timer on this page that the cookie has been set.
  const recorded = useState('newsletter-recorded', () => false)

  const isRecorded = () => document.cookie.split('; ').some(pair => pair.startsWith(`${NAME}=`))

  function record(days: number) {
    document.cookie = `${NAME}=true; Max-Age=${days * DAY}; Path=/`
    recorded.value = true
  }

  function recordSignup() {
    record(365)
    // In a later task: the browser cancels the submission of a form that has left the page
    // by the end of its `submit` event.
    setTimeout(() => mainStore.setNewsletterOpened(false))
  }

  function dismiss() {
    // Never shortens a signup made in the footer or in another tab.
    if (!isRecorded()) record(1)
    mainStore.setNewsletterOpened(false)
  }

  return { recorded, isRecorded, recordSignup, dismiss }
}
