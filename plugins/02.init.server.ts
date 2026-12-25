export default defineNuxtPlugin(async (nuxtApp) => {
  const { $prismic, $swell, $i18n } = nuxtApp
  const mainStore = useMainStore()
  const locale = $i18n.locale.value

  try {
    const categoriesRes = await $swell.categories.list()
    mainStore.setCategories(categoriesRes?.results ?? [])

    const [settings] = await $prismic.client.getAllByType('settings')
    if (settings) mainStore.setSettings(settings.data)

    const [newsletter] = await $prismic.client.getAllByType('newslettermodal', { lang: `${locale}-ca` })
    if (newsletter) mainStore.setNewsletterData(newsletter.data)

    const [message] = await $prismic.client.getAllByType('message_modal', { lang: `${locale}-ca` })
    if (message) mainStore.setMessage(message.data)
  } catch (error) {
    mainStore.setError(error)
    console.error('[init.server]', error)
  }
})
