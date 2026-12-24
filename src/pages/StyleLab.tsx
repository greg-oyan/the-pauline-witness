import { useState } from 'react'
import { Link } from 'react-router-dom'
import Tag from '../components/Tag'
import { corpus } from '../data/corpus'
import styleCorpus from '../data/sblgntStyleCorpus.json'

const methods = {
  meanSentence: ['Mean sentence length', 'Words per complete sentence in the sample, using the edition’s periods and question marks. The original authors did not supply this punctuation.'],
  richness: ['Vocabulary richness (TTR / MATTR)', 'Type-token ratio (TTR) counts distinct forms divided by total words. MATTR averages that ratio across all overlapping 50-word windows.'],
  functionWords: ['Function-word profile', 'Occurrences per 100 words for the six displayed forms. Elided forms are not expanded.'],
  hapax: ['Hapax legomena rate', 'Word forms seen exactly once in this sample, divided by total words. This counts forms, not lemmas or words unique to a book.'],
}
const groups = {
  undisputed: ['Undisputed Paul', 'Seven letters commonly treated as the Pauline comparison set.'],
  disputed: ['Disputed / Pastoral Paul', 'Six letters attributed to Paul whose authorship is debated.'],
  controls: ['Known-author controls', 'Luke (Gospel narrative) and Acts (early church history) are commonly treated as a same-author comparison, not as a securely identified author. Hebrews (a homily) and 1 Peter (a letter) are comparison texts outside the Pauline corpus, not authorship ground truth.'],
}
type Method = keyof typeof methods
type Group = keyof typeof groups
type Sample = '500' | '1000' | 'full'

const bookTitles = new Map<string, string>(corpus.map(({ id, shortTitle }) => [id, shortTitle]))
bookTitles.set('luke', 'Luke')
bookTitles.set('1peter', '1 Peter')
const selectStyle = 'mt-1 block w-full border border-ink bg-paper p-2'

function format(value: number | null, scale = 1, suffix = '') {
  return value === null ? 'Not available' : (value * scale).toFixed(1) + suffix
}

export default function StyleLab() {
  const [method, setMethod] = useState<Method>('meanSentence')
  const [sample, setSample] = useState<Sample>('500')
  const [group, setGroup] = useState<Group>('undisputed')
  const books = styleCorpus.books.filter((book) => book.group === group)

  return (
    <article className="max-w-cover mx-auto px-5 sm:px-10 py-12 sm:py-16">
      <Tag accent>Greek text · exploratory methods</Tag>
      <h1 className="mt-5 display-claim text-5xl sm:text-display-l">SBLGNT Style Lab</h1>
      <p className="mt-5 max-w-measure leading-relaxed text-ink-2">
        Compare word use and sentence length in the Greek New Testament. Change the sample or method
        and see what moves before deciding what a difference might mean.
      </p>
      <aside className="mt-5 border-l-4 border-oxblood bg-vellum px-4 py-3">
        <p className="font-display text-2xl">Style statistics cannot settle authorship</p>
        <p className="mt-1 max-w-measure leading-relaxed text-ink-2">
          Differences can reflect sample length, genre, audience, a secretary (amanuensis),
          or an author’s time of life, not just a different author.
        </p>
      </aside>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <label className="font-semibold">Method
          <select className={selectStyle} value={method} onChange={(event) => setMethod(event.target.value as Method)}>
            {(Object.keys(methods) as Method[]).map((id) => <option key={id} value={id}>{methods[id][0]}</option>)}
          </select>
        </label>
        <label className="font-semibold">Sample length
          <select className={selectStyle} value={sample} onChange={(event) => setSample(event.target.value as Sample)}>
            <option value="500">500 words</option>
            <option value="1000">1,000 words</option>
            <option value="full">Full text</option>
          </select>
        </label>
        <label className="font-semibold">Genre / control group
          <select className={selectStyle} value={group} onChange={(event) => setGroup(event.target.value as Group)}>
            {(Object.keys(groups) as Group[]).map((id) => <option key={id} value={id}>{groups[id][0]}</option>)}
          </select>
        </label>
      </div>

      <p className="mt-4 text-ink-2 text-sm">{methods[method][1]} {groups[group][1]}</p>
      <p className="mt-2 text-ink-2 text-sm">
        Samples start at the beginning of each book. If a book is shorter than the target, the table
        uses and labels its full text. For sentence length, a final uncompleted sentence is excluded.
      </p>

      <table className="mt-4 w-full table-fixed border-collapse text-left text-sm">
        <caption className="sr-only">{methods[method][0]} — {groups[group][0]}</caption>
        <thead>
          <tr className="border-b border-ink">
            <th scope="col" className="w-[29%] py-2 pr-2 sm:w-1/4">Book</th>
            <th scope="col" className="w-1/4 py-2 pr-2">Words used</th>
            <th scope="col" className="py-2">{methods[method][0]}</th>
          </tr>
        </thead>
        <tbody>
          {books.map(({ id, samples }) => {
            const metrics = samples[sample]
            const shorter = sample !== 'full' && metrics.words < Number(sample)
            return (
              <tr key={id} className="border-b border-rule align-top">
                <th scope="row" className="break-words py-3 pr-2">{bookTitles.get(id) ?? id}</th>
                <td className="py-3 pr-2">
                  {metrics.words.toLocaleString('en-US')}
                  {shorter && <span className="block text-ink-3">Full text (shorter)</span>}
                </td>
                <td className="py-3">
                  {method === 'meanSentence' && <>
                    {format(metrics.meanSentence)}
                    <span className="block text-ink-3">{metrics.sentences} complete sentences</span>
                  </>}
                  {method === 'richness' && <>
                    <span className="block">TTR: {format(metrics.ttr, 100, '%')}</span>
                    <span className="block">MATTR: {format(metrics.mattr, 100, '%')}</span>
                  </>}
                  {method === 'functionWords' && (
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-1">
                      {styleCorpus.functionWords.map((word, index) => (
                        <div key={word}><dt lang="grc">{word}</dt><dd>{format(metrics.functionWords[index], 100)}</dd></div>
                      ))}
                    </dl>
                  )}
                  {method === 'hapax' && format(metrics.hapax, 100, '%')}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <section className="mt-8 border-t border-rule pt-5" aria-labelledby="style-source">
        <h2 id="style-source" className="font-display text-2xl">Source and license</h2>
        <p className="mt-2 max-w-measure text-ink-2">
          {styleCorpus.editor}, editor, <cite>{styleCorpus.title}</cite>. {styleCorpus.copyright}.
          Licensed under <a className="text-oxblood underline" href={styleCorpus.licenseUrl}>CC BY 4.0</a>
          {' '}(<a className="text-oxblood underline" href={styleCorpus.licenseUrl + 'legalcode'}>full license text</a>).
          The lab derives these counts from the <a className="text-oxblood underline" href={styleCorpus.source}>pinned Greek source files</a>.
          Words are lowercased and stripped of diacritics, with final sigma unified; editorial
          symbols are ignored, but the words they enclose are counted as printed.
        </p>
        <Link to="/how-we-know" className="mt-3 inline-block text-oxblood underline">Return to How We Know</Link>
      </section>
    </article>
  )
}
