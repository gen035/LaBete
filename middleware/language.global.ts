// Opens the site in the language the visitor picked on an earlier visit (`useLanguagePreference`).
// Only for a page asked from the server: links inside the site already carry their language.
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.client) return

  const consent = useCookie<boolean | null>('LABETE_PRIVACY_PERSO', { readonly: true })
  const language = useCookie<string | null>('labete_language', { readonly: true }).value
  if (!consent.value || (language !== 'fr' && language !== 'en')) return

  // A link of the site opened in a new tab, the language links included, says which language is wanted
  if (useRequestHeaders(['sec-fetch-site'])['sec-fetch-site'] === 'same-origin') return

  // No name: a 404. A blog post may have no translation, or one under another slug.
  const name = useRouteBaseName()(to)
  if (!name || name === 'blog-slug') return

  // Compared by route: this runs again on the redirect's target, while i18n still has the first page's language
  const target = useRouter().resolve(useLocalePath()({ name: String(name), params: to.params, query: to.query }, language))
  if (target.name === to.name) return
  return navigateTo(target.fullPath, { redirectCode: 302 })
})
