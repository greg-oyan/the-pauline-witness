import { expect, it } from 'vitest'
import { evidence } from '../data/evidence'
import { datasetVersion, repositoryUrl } from '../data/versionHistory'
import { citationFiles, datasets, exportDataset, toCsv } from './exportData'

const timestamp = new Date('2025-01-02T03:04:05.000Z')

it.each(datasets)('exports versioned $title JSON and CSV with UTC timestamps', ({ id }) => {
  const json = exportDataset(id, 'json', timestamp)
  const csv = exportDataset(id, 'csv', timestamp)
  expect(json.filename).toBe(`${id}-v0.2.0.json`)
  const payload = JSON.parse(json.text)
  expect(payload).toMatchObject({ dataset: id, datasetVersion, repositoryUrl, exportedAt: timestamp.toISOString() })
  expect(payload.records.length).toBeGreaterThan(0)
  expect(csv.filename).toBe(`${id}-v0.2.0.csv`)
  expect(csv.text).toMatch(/^dataset,datasetVersion,repositoryUrl,exportedAt,/)
  expect(csv.text).toContain(`${id},${datasetVersion},${repositoryUrl},${timestamp.toISOString()},`)
})

it('quotes delimiters, line breaks and JSON cells, and handles empty rows', () => {
  expect(toCsv([{ title: 'a, "b"\nc', flags: ['x'], url: undefined }, { title: 'd' }]))
    .toBe('title,flags,url\r\n"a, ""b""\nc","[""x""]",\r\nd,,\r\n')
  expect(toCsv([], { datasetVersion })).toBe('datasetVersion\r\n')
})

it.each(['csv', 'json'] as const)('keeps pending bibliography and proposed criteria out of %s exports', (format) => {
  const bibliography = exportDataset('verified-bibliography', format, timestamp).text
  expect(bibliography).toContain('justification-dunn')
  expect(bibliography).not.toMatch(/pending-verification|hoehner-ephesians|campbell-deliverance/)
  const cards = exportDataset('evidence-cards', format, timestamp).text
  expect(cards).toContain(evidence[0].id)
  expect(cards).not.toContain('Reassess the claim if')
})

it('provides project citation files with matching versions and repository', () => {
  expect(citationFiles.cff.text).toContain('cff-version: 1.2.0')
  expect(citationFiles.cff.text).toContain('version: "0.2.0"')
  expect(citationFiles.cff.text).toContain(repositoryUrl)
  expect(citationFiles.bib.text).toMatch(/^@misc\{oyan-pauline-witness,\n/)
  expect(citationFiles.bib.text).toContain('author = {Oyan, Greg}')
  expect(citationFiles.bib.text).toContain(datasetVersion)
  expect(citationFiles.bib.text).toContain(`url = {${repositoryUrl}}`)
})
