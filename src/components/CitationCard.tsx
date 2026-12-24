import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { BibliographyWork, ConfidenceCitation } from '../data/types'

export default function CitationCard({ citation, work, number }: {
  citation: ConfidenceCitation
  work: BibliographyWork
  number: number
}) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const timeout = useRef<number>()
  const pinned = useRef(false)
  const [position, setPosition] = useState<{ left: number; top?: number; bottom?: number; maxHeight: number } | null>(null)

  function show() {
    window.clearTimeout(timeout.current)
    const button = trigger.current
    if (!button) return
    const bounds = button.getBoundingClientRect()
    const visibleTop = button.closest('dialog[open]') ? 0 : Math.max(
      0,
      document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0,
      button.closest('.reading-article')?.querySelector('.section-toc')?.getBoundingClientRect().bottom ?? 0,
    )
    if (bounds.bottom <= visibleTop || bounds.top >= window.innerHeight) {
      hide()
      return
    }
    const width = Math.min(352, window.innerWidth - 24)
    const below = window.innerHeight - bounds.bottom - 16
    const above = bounds.top - 16
    const vertical = below >= Math.min(above, 300)
      ? { top: bounds.bottom + 4, maxHeight: below }
      : { bottom: window.innerHeight - bounds.top + 4, maxHeight: above }
    setPosition({ ...vertical, left: Math.max(12, Math.min(bounds.left, window.innerWidth - width - 12)) })
  }

  function hide() {
    window.clearTimeout(timeout.current)
    pinned.current = false
    setPosition(null)
  }

  const open = position !== null
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) hide()
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      const dialog = document.querySelector('dialog[open], [role="dialog"]')
      if (dialog && !dialog.contains(root.current)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      if (root.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true })
      hide()
    }
    const reposition = (event: Event) => {
      if (!(event.target instanceof Node) || !root.current?.contains(event.target)) show()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape, true)
    window.addEventListener('resize', show)
    window.addEventListener('scroll', reposition, true)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape, true)
      window.removeEventListener('resize', show)
      window.removeEventListener('scroll', reposition, true)
      window.clearTimeout(timeout.current)
    }
  }, [open])

  return (
    <div ref={root} className="inline-block"
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') show() }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'mouse' || pinned.current || root.current?.contains(document.activeElement)) return
        timeout.current = window.setTimeout(hide, 120)
      }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) hide() }}>
      <button ref={trigger} type="button" className="citation-chip border border-rule-strong px-2 text-sm text-oxblood"
        aria-label={`Citation ${number}: ${work.authors.join('; ')} (${work.year})`} aria-expanded={open}
        aria-controls={open ? id : undefined}
        onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) show() }}
        onClick={() => {
          if (pinned.current) hide()
          else { pinned.current = true; show() }
        }}>
        {number}
      </button>
      {position && (
        <section id={id} aria-label="Citation preview" className="citation-float border border-rule-strong bg-vellum p-4 text-sm text-ink shadow-lg"
          style={position}>
          <p className="font-medium">{work.authors.join('; ')} ({work.year}). <cite>{work.title}</cite>.</p>
          <p className="mt-1 text-ink-3">{work.publisher} · {citation.pages.includes('–') ? 'pp.' : 'p.'} {citation.pages}</p>
          <p className="mt-2"><strong>Editorial note:</strong> {citation.summary}</p>
          <Link className="mt-1 inline-flex min-h-[44px] items-center text-oxblood underline underline-offset-2"
            to={`/data#bib-${work.id}`} onClick={hide}>
            View in bibliography →
          </Link>
        </section>
      )}
    </div>
  )
}
