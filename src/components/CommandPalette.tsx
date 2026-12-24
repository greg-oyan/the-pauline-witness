import { useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { caricatures } from '../data/caricatures'
import { evidence } from '../data/evidence'
import { letters } from '../data/letters'
import { themes } from '../data/themes'
import { themes as readingThemes } from '../lib/readingPrefs'
import { evidenceDestination, verifiedWorks } from '../lib/searchDestinations'
import CommandDialog from './CommandDialog'
import ShortcutSheet from './ShortcutSheet'

type Theme = typeof readingThemes[number]
type Action = Theme | 'reading' | 'shortcuts'
type Entry = { title: string; group: string; terms?: string; shortcut?: string } & ({ to: string } | { action: Action })

const entries: Entry[] = [
  { title: 'Home', group: 'Page', to: '/' },
  { title: 'Teaching', group: 'Page', to: '/teaching' },
  { title: 'Letters', group: 'Page', to: '/letters' },
  { title: 'How We Know', group: 'Page', to: '/how-we-know' },
  { title: 'Distortions', group: 'Page', to: '/distortions' },
  { title: 'Style Lab', group: 'Page', to: '/style-lab' },
  { title: 'Data', group: 'Page', to: '/data' },
  { title: 'Search', group: 'Page', to: '/search', shortcut: '/' },
  ...readingThemes.map((theme) => ({
    title: `Switch theme: ${theme[0].toUpperCase() + theme.slice(1)}`, group: 'Quick action', action: theme,
  })),
  { title: 'Open Reading preferences', group: 'Quick action', action: 'reading' },
  { title: 'Open Keyboard shortcuts', group: 'Quick action', action: 'shortcuts', shortcut: '?' },
  ...letters.map((letter) => ({ title: letter.title, group: 'Letter', to: `/letters/${letter.id}` })),
  ...themes.map((theme) => ({ title: theme.title, group: 'Theme', to: `/teaching/${theme.id}` })),
  ...evidence.flatMap((card) => {
    const to = evidenceDestination(card)
    return to ? [{ title: card.title, group: 'Evidence card', to }] : []
  }),
  ...caricatures.map((c) => ({ title: c.caricature, group: 'Distortion', to: `/distortions#${c.id}` })),
  ...verifiedWorks.map((work) => ({
    title: work.title, group: 'Bibliography', terms: work.authors.join(' '), to: `/data#bib-${work.id}`,
  })),
]

function search(query: string) {
  const value = query.toLowerCase().trim()
  if (!value) return entries
  const words = value.split(/\s+/)
  return entries.flatMap((entry) => {
    const title = entry.title.toLowerCase()
    const haystack = `${title} ${entry.group.toLowerCase()} ${entry.terms?.toLowerCase() ?? ''}`
    if (!words.every((word) => haystack.includes(word))) return []
    const rank = title === value ? 0 : title.startsWith(value) ? 1 : title.includes(value) ? 2 : 3
    return [{ entry, rank }]
  }).sort((a, b) => a.rank - b.rank).map(({ entry }) => entry)
}

interface Props {
  onReadingPreferences: () => void
  onTheme: (theme: Theme) => void
}

export default function CommandPalette({ onReadingPreferences, onTheme }: Props) {
  const [surface, setSurface] = useState<'palette' | 'shortcuts' | null>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const previousFocus = useRef<HTMLElement | null>(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isMac = /Mac|iPhone|iPad/i.test(navigator.platform)

  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing) return
      const command = (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k'
      if (command) {
        event.preventDefault()
        if (surface === 'palette' || (!surface && document.querySelector('dialog[open]'))) return
        previousFocus.current = trigger.current
        setSurface('palette')
        return
      }
      if (surface || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) return
      if (event.key === '?') {
        event.preventDefault()
        previousFocus.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body
          ? document.activeElement : trigger.current
        setSurface('shortcuts')
      } else if (event.key === '/') {
        event.preventDefault()
        const searchInput = pathname === '/search' ? document.getElementById('search-query') : null
        if (searchInput) searchInput.focus()
        else {
          previousFocus.current = trigger.current
          setSurface('palette')
        }
      }
    }
    document.addEventListener('keydown', shortcuts)
    return () => document.removeEventListener('keydown', shortcuts)
  }, [pathname, surface])

  function select(entry: Entry) {
    if ('to' in entry) {
      setSurface(null)
      navigate(entry.to)
      if (entry.to === '/search' && pathname === '/search') {
        requestAnimationFrame(() => document.getElementById('search-query')?.focus())
      }
    } else if (entry.action === 'shortcuts') {
      setSurface('shortcuts')
    } else {
      setSurface(null)
      if (entry.action === 'reading') onReadingPreferences()
      else onTheme(entry.action)
    }
  }

  return (
    <>
      <button ref={trigger} type="button" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K"
        className="command-trigger" onClick={() => {
          previousFocus.current = trigger.current
          setSurface('palette')
        }}>
        Search <kbd aria-hidden="true">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      {surface === 'palette' && <PaletteDialog onClose={() => setSurface(null)} onSelect={select} returnFocus={previousFocus.current} />}
      {surface === 'shortcuts' && <ShortcutSheet onClose={() => setSurface(null)} returnFocus={previousFocus.current} />}
    </>
  )
}

function PaletteDialog({ onClose, onSelect, returnFocus }: {
  onClose: () => void
  onSelect: (entry: Entry) => void
  returnFocus: HTMLElement | null
}) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const listId = useId()
  const results = search(query)
  const activeId = results.length ? `${listId}-${active}` : undefined

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  function updateQuery(value: string) {
    setQuery(value)
    setActive(0)
  }

  return (
    <CommandDialog title="Command palette" onClose={onClose} returnFocus={returnFocus} initialFocus={input}>
      <label htmlFor={`${listId}-query`} className="sr-only">Search commands and content</label>
      <input ref={input} id={`${listId}-query`} type="text" role="combobox" autoComplete="off"
        aria-autocomplete="list" aria-controls={listId} aria-expanded={results.length > 0} aria-activedescendant={activeId}
        className="w-full border border-rule-strong bg-vellum px-3 text-ink"
        placeholder="Search commands and content…" value={query} onChange={(event) => updateQuery(event.target.value)}
        onKeyDown={(event) => {
          if (!results.length || event.nativeEvent.isComposing) return
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            const delta = event.key === 'ArrowDown' ? 1 : -1
            setActive((index) => (index + delta + results.length) % results.length)
          } else if (event.key === 'Enter') {
            event.preventDefault()
            onSelect(results[active])
          }
        }} />
      <p role="status" className="my-2 text-sm text-ink-3">{results.length} result{results.length === 1 ? '' : 's'}</p>
      <ul id={listId} role="listbox" aria-label="Search results" hidden={!results.length} className="command-results">
        {results.map((entry, index) => (
          <li key={'to' in entry ? entry.to : entry.action} id={`${listId}-${index}`} role="option" aria-selected={index === active}
            className="command-result" onClick={() => onSelect(entry)}>
            <span>{entry.title}<span className="block text-sm text-ink-3">{entry.group}</span></span>
            {entry.shortcut && <kbd className="text-sm text-ink-2">{entry.shortcut}</kbd>}
          </li>
        ))}
      </ul>
      {!results.length && (
        <div className="py-3">
          <p>No matches</p>
          <button type="button" className="mt-2 border border-rule-strong px-3" onClick={() => {
            updateQuery('')
            input.current?.focus()
          }}>Clear query</button>
        </div>
      )}
    </CommandDialog>
  )
}
