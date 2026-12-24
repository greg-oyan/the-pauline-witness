import { useEffect, useRef } from 'react'
import { sourcesById } from '../data/sources'
import ConfidenceBadge from './ConfidenceBadge'
import ConfidenceCitations from './ConfidenceCitations'
import PassageList from './PassageList'

interface Props {
  open: boolean
  onClose: () => void
  sourceIds: string[]
  title?: string
}

export default function SourceDrawer({ open, onClose, sourceIds, title = 'Sources & notes' }: Props) {
  const drawer = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = drawer.current
    if (!open || !dialog) return
    dialog.showModal()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <dialog
      ref={drawer}
      className="fixed inset-y-0 left-auto right-0 m-0 h-full max-h-none w-full max-w-none sm:max-w-md bg-paper border-l border-rule shadow-2xl drawer-scroll overflow-y-auto"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="min-h-full">
        <div className="sticky top-0 bg-paper border-b border-rule px-6 py-4 flex items-center justify-between">
          <div>
            <div className="tag text-ink-3">Depth on demand</div>
            <h2 className="font-display text-xl text-ink leading-tight mt-1">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-ink-3 hover:text-oxblood p-1 transition duration-150"
            aria-label="Close drawer"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M6 6l12 12M6 18L18 6" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-6 space-y-8">
          {sourceIds.length === 0 ? (
            <p className="text-sm text-ink-3">No sources attached to this section.</p>
          ) : (
            sourceIds.map((sid) => {
              const s = sourcesById[sid]
              if (!s) return null
              return (
                <article key={sid}>
                  <header className="mb-3">
                    <h3 className="font-display text-xl text-ink leading-snug">{s.title}</h3>
                    <div className="mt-2">
                      <ConfidenceBadge level={s.confidence} />
                      <ConfidenceCitations targetType="source-note" targetId={s.id} />
                    </div>
                  </header>
                  <p className="font-text text-[14.5px] text-ink-2 leading-relaxed">{s.body}</p>
                  {s.passages.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-rule">
                      <div className="tag mb-2 text-ink-3">References</div>
                      <PassageList passages={s.passages} />
                    </div>
                  )}
                </article>
              )
            })
          )}
        </div>
      </div>
    </dialog>
  )
}
