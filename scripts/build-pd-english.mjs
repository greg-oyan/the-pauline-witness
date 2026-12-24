import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const metadata = {
  title: 'World English Bible Classic',
  edition: '2020 stable text edition',
  revision: '2026-12-21 eBible.org export',
  license: 'Public domain',
  licenseUrl: 'https://ebible.org/eng-web/copyright.htm',
  source: 'https://ebible.org/Scriptures/eng-web_vpl.zip',
  sha256: 'e6566e52e81e0ac6737a6a0252d4fd15bafdf042116515d335b41d699e36a6ab',
}
const bookIds = {
  ROM: 'romans', '1CO': '1corinthians', '2CO': '2corinthians', GAL: 'galatians',
  EPH: 'ephesians', PHI: 'philippians', COL: 'colossians', '1TH': '1thessalonians',
  '2TH': '2thessalonians', '1TI': '1timothy', '2TI': '2timothy', TIT: 'titus', PHM: 'philemon',
}

const workdir = await mkdtemp(join(tmpdir(), 'web-paul-'))
try {
  const archive = join(workdir, 'eng-web_vpl.zip')
  const input = process.argv[2]
  const response = input ? null : await fetch(metadata.source)
  if (response && !response.ok) throw new Error(`Could not download WEB: HTTP ${response.status}`)
  const bytes = input ? await readFile(input) : Buffer.from(await response.arrayBuffer())
  if (createHash('sha256').update(bytes).digest('hex') !== metadata.sha256) {
    throw new Error('WEB archive does not match the pinned edition. Supply the original ZIP or verify and repin the upstream export.')
  }
  await writeFile(archive, bytes)
  const text = execFileSync('unzip', ['-p', archive, 'eng-web_vpl.txt'], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  const books = Object.fromEntries(Object.values(bookIds).map((id) => [id, {}]))
  for (const line of text.split(/\r?\n/)) {
    const code = line.slice(0, 3)
    if (!Object.hasOwn(bookIds, code)) continue
    const match = /^\S+ ([1-9]\d*:[1-9]\d*) (.*)$/.exec(line)
    const book = books[bookIds[code]]
    if (!match || Object.hasOwn(book, match[1])) throw new Error(`Unexpected or duplicate WEB verse: ${line}`)
    if (match[2].trim()) book[match[1]] = match[2]
  }
  if (Object.values(books).some((book) => !Object.keys(book).length)) throw new Error('A Pauline letter was missing from WEB.')
  await writeFile(new URL('../public/data/web-paul.json', import.meta.url), JSON.stringify({ ...metadata, books }) + '\n')
  const verses = Object.values(books).reduce((sum, book) => sum + Object.keys(book).length, 0)
  console.log(`Generated ${verses} WEB verses across ${Object.keys(books).length} Pauline letters.`)
} finally {
  await rm(workdir, { recursive: true, force: true })
}
