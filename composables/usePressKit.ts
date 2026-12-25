import { pressFiles, type PressFile } from '~/utils/pressFiles'

// Press downloads for the layout. The key is a getter: the footer stays mounted on a language switch.
export function usePressKit() {
  const { $prismic } = useNuxtApp()
  const { locale } = useI18n()

  return useAsyncData(() => `press-kit-${locale.value}`, async (): Promise<PressFile[]> => {
    try {
      const [contact] = await $prismic.client.getAllByType('contact', { lang: `${locale.value}-ca` })
      return pressFiles(contact?.data.documents)
    } catch (err) {
      console.error('[press-kit] Failed to fetch Prismic data:', (err instanceof Error && err.message) || String(err))
      return []
    }
  })
}
