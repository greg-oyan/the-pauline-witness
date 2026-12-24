import type { EvidenceCard as EvidenceCardData } from '../data/types'
import { changeViews } from '../data/changeViews'
import useDraftPreview from '../lib/useDraftPreview'
import ConfidenceBadge from './ConfidenceBadge'
import ConfidenceCitations from './ConfidenceCitations'
import Disclosure from './Disclosure'
import PassageList from './PassageList'
import PassageReader from './PassageReader'

interface Props {
  card: EvidenceCardData
}

export default function EvidenceCard({ card }: Props) {
  const previewDrafts = useDraftPreview()
  const changeView = changeViews[card.id]

  return (
    <article id={`card-${card.id}`} tabIndex={-1} className="evidence-card scroll-mt-24 bg-vellum border border-rule p-7 sm:p-8">
      <header className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
        <div className="md:col-span-3">
          <div className="tag mb-3">Evidence card</div>
          <ConfidenceBadge level={card.confidence} size="md" />
        </div>
        <div className="md:col-span-9">
          <h3 className="font-display text-3xl sm:text-display-s text-ink leading-tight max-w-measure">
            {card.title}
          </h3>
          <p className="mt-4 font-text text-[15px] text-ink-2 leading-relaxed max-w-measure">
            {card.claim}
          </p>
        </div>
        <ConfidenceCitations targetType="evidence-card" targetId={card.id} className="md:col-start-4 md:col-span-9" />
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-3">
          <div className="tag">Primary evidence</div>
        </div>
        <div className="md:col-span-9">
          <PassageList passages={card.primaryEvidence} variant="chips" />
        </div>
      </div>

      <div className="mt-6">
        <PassageReader passages={[...card.primaryEvidence, ...card.supportingEvidence]} />
      </div>

      <div className="mt-2 md:ml-[25%] max-w-measure">
        {card.supportingEvidence.length > 0 && (
          <Disclosure summary="Supporting evidence">
            <PassageList passages={card.supportingEvidence} />
          </Disclosure>
        )}
        <Disclosure summary="Tension retained">
          <p className="font-text text-[15px] text-ink-2 leading-relaxed">{card.tension}</p>
        </Disclosure>
        <Disclosure summary="Common distortion">
          <p className="font-text text-[15px] text-ink-2 leading-relaxed">{card.commonDistortion}</p>
        </Disclosure>
        <Disclosure summary="Responsible frame">
          <p className="font-text text-[15px] text-ink-2 leading-relaxed">{card.responsibleFrame}</p>
        </Disclosure>
        {changeView && (changeView.status === 'approved' || previewDrafts) && (
          <Disclosure summary="What would change this view?">
            {changeView.status === 'proposed' && <p className="tag mb-2">Draft — pending Greg's approval</p>}
            <p className="font-text text-[15px] text-ink-2 leading-relaxed">{changeView.text}</p>
          </Disclosure>
        )}
      </div>
    </article>
  )
}
