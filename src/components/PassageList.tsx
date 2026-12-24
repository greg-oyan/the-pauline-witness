import type { PassageRef } from '../data/types'
import CiteChip from './CiteChip'
import PassageReader from './PassageReader'
import { parsePassage } from '../lib/passageReader'

interface Props {
  passages: PassageRef[]
  variant?: 'chips' | 'block'
  withReader?: boolean
}

export default function PassageList({ passages, variant = 'block', withReader = false }: Props) {
  if (passages.length === 0) {
    return <p className="text-sm text-ink-3 italic">None listed.</p>
  }

  if (variant === 'chips') {
    return (
      <div className="flex flex-wrap gap-1.5">
        {passages.map((p, i) => (
          <CiteChip key={i} title={p.note}>
            {p.ref}
          </CiteChip>
        ))}
      </div>
    )
  }

  return (
    <>
      <ul className="space-y-2.5">
        {passages.map((p, i) => (
          <li key={i} className="flex flex-col gap-1">
            <CiteChip>{p.ref}</CiteChip>
            {p.note && (
              <span className="text-ink-3 text-[13px] italic font-text leading-snug pl-1">
                {p.note}
              </span>
            )}
          </li>
        ))}
      </ul>
      {withReader && <div className="mt-3 empty:hidden"><PassageReader passages={passages.filter(({ ref }) => parsePassage(ref))} /></div>}
    </>
  )
}
