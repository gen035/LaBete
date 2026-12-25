import { ref, watch } from 'vue'
import { useProductApi } from '~/composables/useProductApi'

const TAG = 'unique'

/**
 * Ids of the one-of-a-kind products, for cart lines, which carry no tags. Listed once, the
 * first time `needed` turns true. A failed request is tried again the next time it does.
 */
export function useUniquePieces(needed: () => boolean) {
  const { list } = useProductApi()
  const ids = ref<ReadonlySet<string>>(new Set())
  let requested = false

  async function load() {
    requested = true
    try {
      const { results } = await list({ tags: TAG, limit: 100 })
      // The preview route ignores `tags` and returns every product
      ids.value = new Set(results.flatMap(product => product.id && product.tags?.includes(TAG) ? [product.id] : []))
    } catch (err) {
      requested = false
      console.error('useUniquePieces error', err)
    }
  }

  watch(needed, (value) => {
    if (value && !requested) load()
  })

  return ids
}
