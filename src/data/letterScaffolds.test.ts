import { describe, expect, it } from 'vitest'
import { corpus } from './corpus'
import { getLetterPage, letterScaffolds } from './letterScaffolds'
import { letters, lettersById } from './letters'

describe('letter scaffold publication', () => {
  it('has one proposed scaffold for every remaining letter, including Hebrews but not Acts', () => {
    const expected = corpus.filter(({ id }) => id !== 'acts' && !lettersById[id]).map(({ id }) => id).sort()
    expect(letterScaffolds.map(({ id }) => id).sort()).toEqual(expected)
    for (const scaffold of letterScaffolds) {
      expect(scaffold.status).toBe('proposed')
      expect(scaffold.keyPassages).toHaveLength(scaffold.sections.length)
      expect(getLetterPage(scaffold.id)).toBeUndefined()
      expect(getLetterPage(scaffold.id, true)).toBe(scaffold)
    }
  })

  it('leaves published pages unchanged and other records unavailable in preview', () => {
    for (const letter of letters) {
      expect(getLetterPage(letter.id)).toBe(letter)
      expect(getLetterPage(letter.id, true)).toBe(letter)
    }
    for (const id of ['acts', 'missing', 'constructor', undefined]) {
      expect(getLetterPage(id, true)).toBeUndefined()
    }
  })
})
