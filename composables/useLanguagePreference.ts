// The language picked in the header or the menu, kept in `labete_language` (a personalisation cookie) and
// applied on the next visit by `middleware/language.global.ts`.
// Written through `document.cookie`: the header, the menu and the cookie settings all write it, and each
// `useCookie` ref ignores a value equal to its own, even when another one has changed the cookie since.
const NAME = 'labete_language'
const YEAR = 365 * 24 * 60 * 60

export type Language = 'fr' | 'en'

export function useLanguagePreference() {
  const consent = useCookie<boolean | null>('LABETE_PRIVACY_PERSO', { readonly: true })
  // Remembered on this page only, for a visitor who switches language before answering the banner
  const chosen = useState<Language | null>('language-chosen', () => null)

  const record = (language: Language) => {
    document.cookie = `${NAME}=${language}; Max-Age=${YEAR}; Path=/; SameSite=Lax`
  }

  function choose(language: Language) {
    chosen.value = language
    if (consent.value) record(language)
  }

  function applyConsent(granted: boolean) {
    if (!granted) document.cookie = `${NAME}=; Max-Age=0; Path=/`
    else if (chosen.value) record(chosen.value)
  }

  return { choose, applyConsent }
}
