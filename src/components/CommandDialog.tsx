import { useId, useLayoutEffect, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'

interface Props {
  title: string
  onClose: () => void
  returnFocus: HTMLElement | null
  initialFocus?: RefObject<HTMLElement>
  children: ReactNode
}

export default function CommandDialog({ title, onClose, returnFocus, initialFocus, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    initialFocus?.current?.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = overflow
      returnFocus?.focus({ preventScroll: true })
    }
  }, [returnFocus, initialFocus])

  return (
    <dialog ref={dialog} aria-modal="true" aria-labelledby={titleId} className="command-dialog"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }}>
      <div className="p-4 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id={titleId} className="font-display text-2xl">{title}</h2>
          <button type="button" className="border border-rule-strong px-2" onClick={onClose}>Close</button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
