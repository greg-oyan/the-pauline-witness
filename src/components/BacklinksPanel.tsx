import { useId } from 'react'
import { Link } from 'react-router-dom'
import type { Backlink } from '../lib/backlinks'

export default function BacklinksPanel({ links, inToc = false }: { links: readonly Backlink[]; inToc?: boolean }) {
  const headingId = useId()
  if (!links.length) return null
  return (
    <section id={inToc ? 'referenced-by' : undefined} data-toc-label={inToc ? 'Referenced by' : undefined}
      tabIndex={inToc ? -1 : undefined} aria-labelledby={inToc ? headingId : undefined} className="mt-8 border-t border-rule pt-4">
      {inToc
        ? <h2 id={headingId} className="font-display text-3xl">Referenced by</h2>
        : <h3 id={headingId} className="font-display text-xl">Referenced by</h3>}
      <ul className="mt-1 divide-y divide-rule">
        {links.map(({ title, kind, context, to }) => (
          <li key={to + context} className="py-2">
            <p className="tag text-ink-3">{kind}</p>
            <Link to={to} className="inline-flex min-h-[44px] items-center text-oxblood underline underline-offset-2">{title}</Link>
            <p className="max-w-measure text-sm text-ink-2">{context}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
