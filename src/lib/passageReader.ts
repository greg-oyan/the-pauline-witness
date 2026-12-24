import { corpus } from '../data/corpus'

const bookIds = new Map(corpus.filter((book) => book.status !== 'adjacent')
  .map((book) => [book.shortTitle.toLowerCase(), book.id]))

type VersePosition = [chapter: number, verse: number]
type VerseRange = { start: VersePosition; end: VersePosition }
type ParsedPassage = { bookId: string; ranges: VerseRange[] }
type VerseBook = Record<string, string | undefined>
export type VerseCorpus = { books: Record<string, VerseBook | undefined> }

function order([chapter, verse]: VersePosition) {
  return chapter * 1000 + verse
}

export function parsePassage(ref: string): ParsedPassage | null {
  const match = /^(.+?)\s+([1-9]\d{0,2}:.+)$/.exec(ref.trim())
  if (!match) return null
  const bookId = bookIds.get(match[1].toLowerCase())
  if (!bookId) return null

  let chapter = 0
  const ranges: VerseRange[] = []
  for (const part of match[2].split(/[,;]/)) {
    const section = /^(?:([1-9]\d{0,2}):)?([1-9]\d{0,2})(?:\s*[-–—]\s*(?:([1-9]\d{0,2}):)?([1-9]\d{0,2}))?$/.exec(part.trim())
    if (!section) return null
    const start: VersePosition = [Number(section[1] ?? chapter), Number(section[2])]
    const end: VersePosition = [Number(section[3] ?? start[0]), Number(section[4] ?? start[1])]
    if (!start[0] || order(start) > order(end)) return null
    ranges.push({ start, end })
    chapter = end[0]
  }
  return { bookId, ranges }
}

export function lookupVerses(passage: ParsedPassage, english: VerseCorpus, greek: VerseCorpus) {
  const en = english.books[passage.bookId] ?? {}
  const gr = greek.books[passage.bookId] ?? {}
  const chapterEnds = new Map<number, number>()
  for (const key of [...Object.keys(en), ...Object.keys(gr)]) {
    const [chapter, verse] = key.split(':').map(Number)
    chapterEnds.set(chapter, Math.max(verse, chapterEnds.get(chapter) ?? 0))
  }
  const keys = new Set<string>()
  for (const { start, end } of passage.ranges) {
    for (let chapter = start[0]; chapter <= end[0]; chapter++) {
      const first = chapter === start[0] ? start[1] : 1
      const last = chapter === end[0] ? end[1] : Math.max(first, chapterEnds.get(chapter) ?? 0)
      for (let verse = first; verse <= last; verse++) keys.add(`${chapter}:${verse}`)
    }
  }
  return [...keys].map((key) => ({ key, english: en[key], greek: gr[key] }))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isVerseCorpus(value: unknown): value is VerseCorpus {
  if (!isRecord(value) || !isRecord(value.books)) return false
  const books = value.books
  return [...bookIds.values()].every((id) => {
    const book = books[id]
    return isRecord(book) && Object.keys(book).length > 0 && Object.entries(book).every(
      ([key, text]) => /^[1-9]\d*:[1-9]\d*$/.test(key) && typeof text === 'string' && !!text.trim(),
    )
  })
}

async function fetchCorpus(filename: string) {
  const response = await fetch(`./data/${filename}`)
  if (!response.ok) throw new Error('Verse file could not be loaded')
  const data: unknown = await response.json()
  if (!isVerseCorpus(data)) throw new Error('Invalid verse file')
  return data
}

let pending: Promise<{ english: VerseCorpus; greek: VerseCorpus }> | undefined

export function loadPassageTexts() {
  pending ??= Promise.all([fetchCorpus('web-paul.json'), fetchCorpus('sblgnt-paul.json')])
    .then(([english, greek]) => ({ english, greek }))
    .catch((error: unknown) => {
      pending = undefined
      throw error
    })
  return pending
}
