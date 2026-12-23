import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { functionWords, measureSample, tokenize } from './sblgnt-metrics.mjs'

const revision = '489e9591fcb25c7d13c953247376aec4e3b5f431'
const source = `https://github.com/LogosBible/SBLGNT/tree/${revision}/data/sblgnt/text`
const download = `https://raw.githubusercontent.com/LogosBible/SBLGNT/${revision}/data/sblgnt/text`
const metadata = {
  title: 'The Greek New Testament: SBL Edition',
  editor: 'Michael W. Holmes',
  copyright: '© 2010 Society of Biblical Literature and Logos Bible Software',
  license: 'CC BY 4.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  source,
  revision,
}
const groups = {
  undisputed: {
    romans: 'Rom', '1corinthians': '1Cor', '2corinthians': '2Cor',
    galatians: 'Gal', philippians: 'Phil', '1thessalonians': '1Thess', philemon: 'Phlm',
  },
  disputed: {
    ephesians: 'Eph', colossians: 'Col', '2thessalonians': '2Thess',
    '1timothy': '1Tim', '2timothy': '2Tim', titus: 'Titus',
  },
  controls: { luke: 'Luke', acts: 'Acts', hebrews: 'Heb', '1peter': '1Pet' },
}

async function loadBook(abbreviation) {
  const filename = `${abbreviation}.txt`
  if (process.argv[2]) return readFile(join(process.argv[2], filename), 'utf8')
  const response = await fetch(`${download}/${filename}`)
  if (!response.ok) throw new Error(`Could not download ${filename}: HTTP ${response.status}`)
  return response.text()
}

function readVerses(abbreviation, text) {
  const verses = {}
  const lines = text.trim().split(/\r?\n/)
  for (const line of lines.slice(1)) {
    const match = /^([^ ]+) (\d+:\d+)\t(.+)$/.exec(line)
    if (!match || match[1] !== abbreviation || Object.hasOwn(verses, match[2])) {
      throw new Error(`Unexpected or duplicate verse in ${abbreviation}: ${line}`)
    }
    verses[match[2]] = match[3].trim()
  }
  if (!Object.keys(verses).length) throw new Error(`No verses in ${abbreviation}`)
  return verses
}

const books = await Promise.all(Object.entries(groups).flatMap(([group, books]) =>
  Object.entries(books).map(async ([id, abbreviation]) => {
    const verses = readVerses(abbreviation, await loadBook(abbreviation))
    const book = tokenize(Object.values(verses).join(' '))
    const samples = Object.fromEntries(['500', '1000', 'full'].map((length) => [
      length,
      measureSample(book, length === 'full' ? undefined : Number(length)),
    ]))
    return { id, group, verses, samples }
  }),
))
const styleCorpus = { ...metadata, functionWords, books: books.map(({ id, group, samples }) => ({ id, group, samples })) }
const paulCorpus = {
  ...metadata,
  books: Object.fromEntries(books.filter(({ group }) => group !== 'controls').map(({ id, verses }) => [id, verses])),
}
await Promise.all([
  writeFile(new URL('../src/data/sblgntStyleCorpus.json', import.meta.url), JSON.stringify(styleCorpus, null, 2) + '\n'),
  writeFile(new URL('../public/data/sblgnt-paul.json', import.meta.url), JSON.stringify(paulCorpus) + '\n'),
])
console.log(`Generated metrics for ${books.length} books and verse text for ${Object.keys(paulCorpus.books).length} Pauline letters.`)
