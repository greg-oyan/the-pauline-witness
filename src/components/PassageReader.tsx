import { useEffect, useId, useState } from 'react'
import type { PassageRef } from '../data/types'
import { loadPassageTexts, lookupVerses, parsePassage } from '../lib/passageReader'
import Disclosure from './Disclosure'

type ReaderState = { status: 'loading' | 'error' | 'offline' }
  | { status: 'ready'; texts: Awaited<ReturnType<typeof loadPassageTexts>> }

export default function PassageReader({ passages }: { passages: PassageRef[] }) {
  const refs = [...new Set(passages.map(({ ref }) => ref))]
  if (refs.length === 0) return null
  return (
    <Disclosure summary="Read passage (English + Greek)">
      <PassagePanel refs={refs} />
    </Disclosure>
  )
}

function PassagePanel({ refs }: { refs: string[] }) {
  const selectId = useId()
  const [ref, setRef] = useState(refs[0])
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<ReaderState>({ status: 'loading' })

  useEffect(() => {
    let ignore = false
    loadPassageTexts().then((texts) => {
      if (!ignore) setState({ status: 'ready', texts })
    }, () => {
      if (!ignore) setState({ status: navigator.onLine ? 'error' : 'offline' })
    })
    return () => { ignore = true }
  }, [attempt])

  const parsed = parsePassage(ref)
  const verses = state.status === 'ready' && parsed ? lookupVerses(parsed, state.texts.english, state.texts.greek) : []

  return (
    <div className="border border-rule bg-paper p-3 sm:p-5">
      <label htmlFor={selectId} className="block font-semibold text-sm">Passage</label>
      <select id={selectId} className="mt-1 w-full max-w-full border border-ink bg-vellum p-2 text-sm"
        value={ref} onChange={(event) => setRef(event.target.value)}>
        {refs.map((item) => <option key={item}>{item}</option>)}
      </select>
      {state.status === 'loading' && <p className="mt-3" role="status">Loading English and Greek texts…</p>}
      {(state.status === 'error' || state.status === 'offline') && (
        <div className="mt-3">
          <p role="status">{state.status === 'offline'
            ? 'You’re offline. Reconnect to load the passage, then try again.'
            : 'The passage texts could not load. Try again.'}</p>
          <button type="button" className="mt-2 border border-ink px-3 py-1.5 text-sm hover:underline"
            onClick={() => { setState({ status: 'loading' }); setAttempt(attempt + 1) }}>
            Retry loading passage
          </button>
        </div>
      )}
      {state.status === 'ready' && (verses.some((verse) => verse.english || verse.greek) ? (
        <div className="mt-4" role="region" aria-label={`Verse comparison for ${ref}`}>
          <div className="hidden md:grid grid-cols-2 gap-5 border-b border-ink pb-2 text-sm font-semibold" aria-hidden="true">
            <span>English · WEB</span><span>Greek · SBLGNT</span>
          </div>
          <ol className="divide-y divide-rule">
            {verses.map((verse) => (
              <li key={verse.key} className="py-3">
                <span className="tag">{verse.key}</span>
                <div className="mt-1 grid gap-x-5 gap-y-2 break-words text-[15px] leading-relaxed md:grid-cols-2">
                  <p><span className="block text-xs font-semibold md:sr-only">English · WEB</span>
                    {verse.english ?? 'Not present in this edition.'}</p>
                  <p><span className="block text-xs font-semibold md:sr-only">Greek · SBLGNT</span>
                    {verse.greek ? <span lang="grc">{verse.greek}</span> : 'Not present in this edition.'}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : <p className="mt-3" role="status">No verse text is available for this reference.</p>)}
      <p className="mt-4 border-t border-rule pt-3 text-sm leading-relaxed text-ink-2">
        English: <a className="text-oxblood underline" href="https://ebible.org/Scriptures/eng-web_vpl.zip">World English Bible Classic source</a>,
        2020 stable text edition (eBible.org, 2026-12-21 export),
        {' '}<a className="text-oxblood underline" href="https://ebible.org/eng-web/copyright.htm">public domain</a>.
        Greek: Michael W. Holmes, ed., <a className="text-oxblood underline" href="https://github.com/LogosBible/SBLGNT/tree/489e9591fcb25c7d13c953247376aec4e3b5f431/data/sblgnt/text">The Greek New Testament: SBL Edition</a>,
        © 2010 Society of Biblical Literature and Logos Bible Software,
        {' '}<a className="text-oxblood underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        Verses are paired by their printed numbers, not word by word; wording and numbering can differ.
      </p>
    </div>
  )
}
