import { getCitationsFor } from '../data/bibliography'
import type { ConfidenceCitation } from '../data/types'
import useDraftPreview from '../lib/useDraftPreview'
import CitationCard from './CitationCard'

interface Props {
  targetType: ConfidenceCitation['targetType']
  targetId: string
  className?: string
  verifiedOnly?: boolean
}

export default function ConfidenceCitations({ targetType, targetId, className = 'mt-3', verifiedOnly = false }: Props) {
  const previewDrafts = useDraftPreview()
  const entries = getCitationsFor(targetType, targetId, !verifiedOnly && previewDrafts)
  if (!entries.length) return null

  return (
    <div className={`text-left text-ink-2 ${className}`}>
      <div className="flex flex-wrap gap-1">
        {entries.filter(({ pending }) => !pending).map(({ citation, work }, index) => (
          <CitationCard key={citation.id} citation={citation} work={work} number={index + 1} />
        ))}
      </div>
      <details>
        <summary className="tag cursor-pointer underline underline-offset-4">
          Citations ({entries.length})
        </summary>
        <ul className="mt-3 space-y-4 border-l border-rule pl-3">
          {entries.map(({ citation, work, pending }) => (
            <li key={citation.id} className="break-words text-sm">
              <p className="tag mb-1">
                {citation.stance}{pending && ' · Pending verification'}
              </p>
              <p className="font-medium">
                {work.authors.join('; ')} ({work.year}).{' '}
                {work.url ? (
                  <a href={work.url} className="text-oxblood underline underline-offset-2">{work.title}</a>
                ) : <em>{work.title}</em>}
                {citation.pages && ` · ${citation.pages.includes('–') ? 'pp.' : 'p.'} ${citation.pages}`}
              </p>
              <p className="mt-1"><strong>Editorial note:</strong> {citation.summary}</p>
              {pending && work.verificationNote && <p className="mt-1 text-ink-3">{work.verificationNote}</p>}
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
