import { describe, expect, it } from 'vitest'
import { authenticityCases } from '../data/authenticity'
import { caricatures } from '../data/caricatures'
import { corpus, corpusById, undisputedIds } from '../data/corpus'
import { evidence, evidenceById } from '../data/evidence'
import { letters } from '../data/letters'
import { sources, sourcesById } from '../data/sources'
import { themes, themesById } from '../data/themes'
import { confidenceLabel, confidenceLevel, confidenceShort, midYearOf, romanize, weightLabel, weightLevel } from './confidence'

describe('confidence and chronology', () => {
  it('ranks the confidence and marker scales consistently', () => {
    expect(Object.values(confidenceLevel)).toEqual([4, 3, 2, 1])
    expect(Object.keys(confidenceLabel)).toEqual(Object.keys(confidenceLevel))
    expect(Object.keys(confidenceShort)).toEqual(Object.keys(confidenceLevel))
    expect(Object.values(weightLevel)).toEqual([1, 2, 3])
    expect(Object.keys(weightLabel)).toEqual(Object.keys(weightLevel))
  })

  it.each([
    ['c. 56–57 CE', 56.5],
    ['c. 56-57 CE', 56.5],
    ['c. 60s–80s CE', 75],
    ['late 1st to early 2nd century', 105],
    ['early 2nd century', 110],
    ['late 1st century', 95],
    ['c. 50s CE', 55],
    ['undated', 70],
    ['', 70],
  ])('plots %j at %d', (date, year) => {
    expect(midYearOf(date)).toBe(year)
  })

  it('uses Roman chapter labels where available and falls back to digits', () => {
    expect(romanize(4)).toBe('iv')
    expect(romanize(11)).toBe('11')
  })
})

describe('editorial data', () => {
  it('has unique IDs within each dataset', () => {
    for (const items of [authenticityCases, caricatures, corpus, evidence, letters, sources, themes]) {
      expect(new Set(items.map(({ id }) => id)).size).toBe(items.length)
    }
  })

  it('resolves letter pages and their linked claims, themes and sources', () => {
    for (const letter of letters) {
      expect(corpusById, letter.id).toHaveProperty(letter.id)
      for (const id of letter.claimIds) expect(evidenceById, letter.id).toHaveProperty(id)
      for (const id of letter.themeIds) expect(themesById, letter.id).toHaveProperty(id)
      for (const id of letter.sourceIds) expect(sourcesById, letter.id).toHaveProperty(id)
    }
  })

  it('resolves references from the evidence, themes, and caricatures', () => {
    for (const item of [...evidence, ...themes]) {
      for (const id of item.letterIds) expect(corpusById, item.id).toHaveProperty(id)
    }
    for (const item of [...evidence, ...caricatures]) {
      for (const id of item.themeIds) expect(themesById, item.id).toHaveProperty(id)
    }
    for (const item of themes) {
      for (const id of item.sourceIds) expect(sourcesById, item.id).toHaveProperty(id)
    }
  })

  it('links each authenticity case to a comparison letter, the undisputed baseline, and sources', () => {
    for (const item of authenticityCases) {
      expect(corpusById, item.id).toHaveProperty(item.comparisonLetter)
      expect(item.baseline, item.id).not.toContain(item.comparisonLetter)
      expect([...item.baseline].sort(), item.id).toEqual([...undisputedIds].sort())
      for (const id of item.sourceIds) expect(sourcesById, item.id).toHaveProperty(id)
    }
  })
})
