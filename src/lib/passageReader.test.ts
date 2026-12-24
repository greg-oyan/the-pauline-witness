import { describe, expect, it } from 'vitest'
import { evidence } from '../data/evidence'
import greek from '../../public/data/sblgnt-paul.json'
import english from '../../public/data/web-paul.json'
import { lookupVerses, parsePassage } from './passageReader'

describe('parsePassage', () => {
  it('handles numbered books, single verses, and chapter-spanning or disjoint ranges', () => {
    expect(parsePassage(' 1 Corinthians 15:3 ')).toEqual({
      bookId: '1corinthians', ranges: [{ start: [15, 3], end: [15, 3] }],
    })
    expect(parsePassage('Galatians 5:25–6:2, 4; 6:6-7')).toEqual({
      bookId: 'galatians',
      ranges: [{ start: [5, 25], end: [6, 2] }, { start: [6, 4], end: [6, 4] }, { start: [6, 6], end: [6, 7] }],
    })
  })

  it.each(['', 'Acts 1:1', 'Romans 0:1', 'Romans 2:0', 'Romans 4:9–3:10', 'Romans 4:9, nonsense'])(
    'rejects unsupported or invalid references: %s', (ref) => expect(parsePassage(ref)).toBeNull(),
  )
})

describe('lookupVerses', () => {
  it('pairs verbatim verse strings at the same edition key and skips unrequested verses', () => {
    const rows = lookupVerses(parsePassage('Romans 6:1–4, 15')!, english, greek)
    expect(rows.map((row) => row.key)).toEqual(['6:1', '6:2', '6:3', '6:4', '6:15'])
    expect(rows[0]).toEqual({ key: '6:1', english: english.books.romans['6:1'], greek: greek.books.romans['6:1'] })
    const across = lookupVerses(parsePassage('Galatians 5:25–6:2')!, english, greek)
    expect(across.map((row) => row.key)).toEqual(['5:25', '5:26', '6:1', '6:2'])
  })

  it('does not substitute adjacent verses when an edition omits a verse', () => {
    expect(lookupVerses(parsePassage('Romans 1:2')!, { books: {} }, greek)).toEqual([
      { key: '1:2', english: undefined, greek: greek.books.romans['1:2'] },
    ])
    expect(lookupVerses(parsePassage('Romans 99:1')!, english, greek)).toEqual([
      { key: '99:1', english: undefined, greek: undefined },
    ])
  })

  it('has both editions for every current evidence reference', () => {
    expect(Object.keys(english.books).sort()).toEqual(Object.keys(greek.books).sort())
    expect(Object.keys(english.books)).toHaveLength(13)
    for (const { ref } of evidence.flatMap((card) => [...card.primaryEvidence, ...card.supportingEvidence])) {
      const parsed = parsePassage(ref)
      expect(parsed, ref).not.toBeNull()
      const verses = lookupVerses(parsed!, english, greek)
      expect(verses.length, ref).toBeGreaterThan(0)
      expect(verses.every((verse) => verse.english && verse.greek), ref).toBe(true)
    }
  })
})
