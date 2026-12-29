import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react'
import { applyReadingPrefs, colorSchemeQuery, defaults, loadReadingPrefs, saveReadingPrefs } from '../lib/readingPrefs'
import type { ReadingPrefs } from '../lib/readingPrefs'

export interface ReadingControlsHandle {
  open: () => void
  setTheme: (theme: NonNullable<ReadingPrefs['theme']>) => void
}

export default forwardRef<ReadingControlsHandle>(function ReadingControls(_, ref) {
  const [prefs, setPrefs] = useState(loadReadingPrefs)
  const [open, setOpen] = useState(false)
  const id = useId()
  const control = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const themeField = useRef<HTMLSelectElement>(null)

  useImperativeHandle(ref, () => ({
    open: () => setOpen(true),
    setTheme: (theme) => update({ ...prefs, theme }),
  }))

  useEffect(() => {
    const system = matchMedia(colorSchemeQuery)
    const apply = () => applyReadingPrefs(prefs)
    apply()
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [prefs])

  useEffect(() => {
    if (!open) return
    themeField.current?.focus()

    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !control.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      setOpen(false)
      if (control.current?.contains(document.activeElement)) trigger.current?.focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  function update(next: ReadingPrefs) {
    setPrefs(next)
    saveReadingPrefs(next)
  }

  return (
    <div ref={control} className="reading-controls">
      <button type="button" ref={trigger} aria-expanded={open} aria-controls={id}
        className="font-display text-base text-ink-2 hover:text-oxblood transition duration-150"
        onClick={() => setOpen(!open)}>
        Reading preferences
      </button>
      <section id={id} hidden={!open} aria-label="Reading preferences" className="reading-controls-panel">
        <div className="reading-controls-field">
          <label htmlFor={`${id}-theme`}>Theme</label>
          <select id={`${id}-theme`} ref={themeField} value={prefs.theme ?? 'system'} onChange={(event) => {
            const theme = event.target.value as NonNullable<ReadingPrefs['theme']> | 'system'
            update({ ...prefs, theme: theme === 'system' ? null : theme })
          }}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="sepia">Sepia</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <div className="reading-controls-field">
          <label htmlFor={`${id}-size`}>Font size</label>
          <select id={`${id}-size`} value={prefs.fontSize} onChange={(event) => update({ ...prefs, fontSize: event.target.value as ReadingPrefs['fontSize'] })}>
            <option value="sm">Small (94%)</option>
            <option value="md">Standard (100%)</option>
            <option value="lg">Large (112.5%)</option>
          </select>
        </div>
        <div className="reading-controls-field">
          <label htmlFor={`${id}-measure`}>Line width</label>
          <select id={`${id}-measure`} value={prefs.measure} onChange={(event) => update({ ...prefs, measure: event.target.value as ReadingPrefs['measure'] })}>
            <option value="narrow">Narrow</option>
            <option value="standard">Standard</option>
            <option value="wide">Wide</option>
          </select>
        </div>
        <button type="button" className="reading-controls-reset" onClick={() => update(defaults)}>Reset</button>
      </section>
    </div>
  )
})
