import { describe, expect, it } from 'vitest'
import { measureSample, tokenize } from '../../scripts/sblgnt-metrics.mjs'
import corpus from '../data/sblgntStyleCorpus.json'

describe('SBLGNT style metrics', () => {
  it('counts normalized written forms and punctuation across verses', () => {
    const book = tokenize('⸀Καί λόγος· καὶ λόγος·\nδὲ λόγον; Δέ ἐν.')
    expect(book.sentenceEnds).toEqual([6, 8])
    const metrics = measureSample(book)
    expect(metrics).toMatchObject({ words: 8, sentences: 2, meanSentence: 4, ttr: 5 / 8, hapax: 2 / 8 })
    expect(metrics.functionWords).toEqual([2 / 8, 2 / 8, 0, 0, 1 / 8, 0])
  })

  it('counts all sample words but does not count the partial last sentence', () => {
    expect(measureSample(tokenize('καὶ δέ. Καὶ γὰρ ἐν.'), 4))
      .toMatchObject({ words: 4, sentences: 1, meanSentence: 2, ttr: 3 / 4, hapax: 2 / 4 })
  })

  it('averages TTR over overlapping 50-word windows', () => {
    const book = tokenize('καὶ '.repeat(50) + 'δέ.')
    expect(measureSample(book).mattr).toBeCloseTo((1 / 50 + 2 / 50) / 2)
    expect(measureSample(book, 49).mattr).toBeNull()
  })

  it('returns unavailable ratios and sentence mean when the sample has no data', () => {
    expect(measureSample(tokenize('')))
      .toEqual({ words: 0, sentences: 0, meanSentence: null, ttr: null, mattr: null, hapax: null, functionWords: Array(6).fill(null) })
    expect(measureSample(tokenize('καί')).meanSentence).toBeNull()
  })

  it('ships all 17 books and uses full text when a book is below the target', () => {
    expect(corpus.books.filter(({ group }) => group === 'undisputed')).toHaveLength(7)
    expect(corpus.books.filter(({ group }) => group === 'disputed')).toHaveLength(6)
    expect(corpus.books.filter(({ group }) => group === 'controls').map(({ id }) => id)).toEqual(['luke', 'acts', 'hebrews', '1peter'])
    const philemon = corpus.books.find(({ id }) => id === 'philemon')!
    expect(philemon.samples[500].words).toBeLessThan(500)
    expect(philemon.samples[500]).toEqual(philemon.samples.full)
    const titus = corpus.books.find(({ id }) => id === 'titus')!
    expect(titus.samples[500].words).toBe(500)
    expect(titus.samples[1000]).toEqual(titus.samples.full)
    expect(titus.samples[500].ttr).not.toEqual(titus.samples.full.ttr)
  })
})
