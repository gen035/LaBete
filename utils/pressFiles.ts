import { asText, isFilled } from '@prismicio/client'
import type { ContactData } from '~/types/prismic'

export type PressFile = { url: string, name: string, action: string }

/** Downloads of the Prismic `contact` document; a row without a file or a name is left out. */
export function pressFiles(documents?: ContactData['documents'] | null): PressFile[] {
  return (documents ?? []).flatMap(({ name, document, boutton }) => {
    const label = asText(name ?? [])
    if (!label || !isFilled.linkToMedia(document)) return []
    return [{ url: document.url, name: label, action: asText(boutton ?? []) }]
  })
}
