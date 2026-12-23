import citationCff from '../../CITATION.cff?raw'
import { getVerifiedBibliography } from '../data/bibliography'
import { corpus } from '../data/corpus'
import { evidence } from '../data/evidence'
import { themes } from '../data/themes'
import { datasetVersion, repositoryUrl } from '../data/versionHistory'

export const datasets = [
  { id: 'corpus', title: 'Corpus' },
  { id: 'evidence-cards', title: 'Evidence Cards' },
  { id: 'themes', title: 'Themes' },
  { id: 'verified-bibliography', title: 'Verified Bibliography' },
] as const

export type DatasetId = typeof datasets[number]['id']
export type DatasetFormat = 'json' | 'csv'

const datasetRows: Record<DatasetId, () => readonly object[]> = {
  corpus: () => corpus,
  'evidence-cards': () => evidence,
  themes: () => themes,
  'verified-bibliography': () => getVerifiedBibliography().map(({ citation, work }) => ({
    ...citation,
    authors: work.authors,
    year: work.year,
    title: work.title,
    publisher: work.publisher,
    isbnOrDoi: work.isbnOrDoi,
    url: work.url,
    openAccess: work.openAccess,
    verificationNote: work.verificationNote,
  })),
}

function csvCell(value: unknown): string {
  const cell = value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value)
  return /[",\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell
}

export function toCsv(records: readonly object[], metadata: Record<string, string> = {}) {
  const rows = records.map((record): Record<string, unknown> => ({ ...record, ...metadata }))
  const columns = [...new Set([...Object.keys(metadata), ...rows.flatMap(Object.keys)])]
  return [columns.map(csvCell).join(','), ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(','))].join('\r\n') + '\r\n'
}

export function exportDataset(dataset: DatasetId, format: DatasetFormat, now = new Date()) {
  const records = datasetRows[dataset]()
  const metadata = { dataset, datasetVersion, repositoryUrl, exportedAt: now.toISOString() }
  return {
    filename: `${dataset}-${datasetVersion}.${format}`,
    mime: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8',
    text: format === 'json' ? JSON.stringify({ ...metadata, records }, null, 2) + '\n' : toCsv(records, metadata),
  }
}

export const citationFiles = {
  cff: { filename: 'CITATION.cff', mime: 'application/yaml;charset=utf-8', text: citationCff },
  bib: {
    filename: 'the-pauline-witness.bib',
    mime: 'text/plain;charset=utf-8',
    text: `@misc{oyan-pauline-witness,
  author = {Oyan, Greg},
  title = {{The Pauline Witness}},
  howpublished = {Editorial datasets, ${datasetVersion}},
  url = {${repositoryUrl}}
}
`,
  },
}

export function downloadFile({ filename, mime, text }: { filename: string; mime: string; text: string }) {
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
