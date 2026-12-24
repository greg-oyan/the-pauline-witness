import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import Tag from '../components/Tag'
import { datasetVersion, repositoryUrl, versionHistory } from '../data/versionHistory'
import { citationFiles, datasets, downloadFile, exportDataset } from '../lib/exportData'
import { verifiedWorks } from '../lib/searchDestinations'
import BacklinksPanel from '../components/BacklinksPanel'
import { backlinksForWork } from '../lib/backlinks'

const buttonStyle = 'border border-ink px-3 py-2 text-sm hover:bg-ink hover:text-paper'

export default function DataPage() {
  const [copyStatus, setCopyStatus] = useState('')
  const { hash } = useLocation()

  async function copyCitation(format: keyof typeof citationFiles) {
    const file = citationFiles[format]
    try {
      await navigator.clipboard.writeText(file.text)
      setCopyStatus(`${file.filename} copied.`)
    } catch {
      setCopyStatus(`Could not copy ${file.filename}. Use its download button instead.`)
    }
  }

  return (
    <article className="max-w-cover mx-auto px-5 sm:px-10 py-12 sm:py-16">
      <Tag accent>Editorial datasets · {datasetVersion}</Tag>
      <h1 className="mt-5 display-claim text-5xl sm:text-display-l">Data &amp; Citation</h1>
      <p className="mt-5 max-w-measure text-ink-2">
        Download the public editorial data and cite the version you used. Each export records its version,
        the <a href={repositoryUrl} className="text-oxblood underline">source repository</a>, and the UTC time of download.
        The bibliography includes only page-verified citations; it is not a complete reading list.
      </p>

      <section className="mt-10" aria-labelledby="datasets-heading">
        <h2 id="datasets-heading" className="font-display text-3xl">Download datasets</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {datasets.map(({ id, title }) => (
            <div key={id} className="border border-rule bg-vellum p-5">
              <h3 className="font-display text-2xl">{title}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {(['json', 'csv'] as const).map((format) => (
                  <button key={format} type="button" className={buttonStyle}
                    aria-label={`Download ${format.toUpperCase()} for ${title}`}
                    onClick={() => downloadFile(exportDataset(id, format))}>
                    Download {format.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="citation-heading">
        <h2 id="citation-heading" className="font-display text-3xl">Cite this project</h2>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
          {(['cff', 'bib'] as const).map((format) => {
            const label = format === 'cff' ? 'CITATION.cff' : 'BibTeX'
            return (
              <div key={format} className="flex flex-wrap gap-2">
                <button type="button" className={buttonStyle} onClick={() => downloadFile(citationFiles[format])}>Download {label}</button>
                <button type="button" className={buttonStyle} onClick={() => void copyCitation(format)}>Copy {label}</button>
              </div>
            )
          })}
        </div>
        <p role="status" className="mt-2 min-h-6 text-sm text-ink-3">{copyStatus}</p>
      </section>

      <section className="mt-8" aria-labelledby="bibliography-heading">
        <h2 id="bibliography-heading" className="font-display text-3xl">Verified bibliography</h2>
        <ul className="mt-4 divide-y divide-rule">
          {verifiedWorks.map((work) => (
            <li key={work.id} id={`bib-${work.id}`} tabIndex={-1}
              data-targeted={hash === `#bib-${work.id}`} className="bibliography-entry py-3 text-ink-2">
              {work.authors.join('; ')} ({work.year}).{' '}
              {work.url ? <a href={work.url} className="text-oxblood underline">{work.title}</a> : <cite>{work.title}</cite>}
              <BacklinksPanel links={backlinksForWork(work.id)} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="history-heading">
        <h2 id="history-heading" className="font-display text-3xl">Version history</h2>
        <table className="mt-4 w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-ink">
              <th scope="col" className="py-2 pr-4">Version</th>
              <th scope="col" className="py-2">Changes</th>
            </tr>
          </thead>
          <tbody>
            {versionHistory.map(({ version, changes }) => (
              <tr key={version} className="border-b border-rule">
                <th scope="row" className="py-3 pr-4 font-mono">{version}</th>
                <td className="py-3 text-ink-2">{changes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </article>
  )
}
