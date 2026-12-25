import { describe, expect, it } from 'vitest'
import type { ContactData } from '~/types/prismic'
import { pressFiles } from '~/utils/pressFiles'

const heading = (text: string) => [{ type: 'heading1', text, spans: [] }]
const file = { link_type: 'Media', kind: 'file', id: 'x', url: 'https://cdn.test/press.zip', name: 'press.zip', size: '1' }
const documents = (...rows: object[]) => rows as unknown as ContactData['documents']

describe('pressFiles', () => {
  it('reads the name, file and button of each row', () => {
    expect(pressFiles(documents({ name: heading('Press Kit'), document: file, boutton: heading('Download') })))
      .toEqual([{ url: 'https://cdn.test/press.zip', name: 'Press Kit', action: 'Download' }])
  })

  it('leaves out a row without a file or without a name', () => {
    expect(pressFiles(documents(
      { name: heading('Press Kit'), document: { link_type: 'Media' }, boutton: heading('Download') },
      { name: [], document: file, boutton: heading('Download') },
    ))).toEqual([])
  })

  it('has nothing to list without documents', () => {
    expect(pressFiles(undefined)).toEqual([])
    expect(pressFiles(null)).toEqual([])
  })
})
