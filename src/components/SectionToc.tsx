import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

interface Entry {
  id: string
  label: string
}

export default function SectionToc() {
  const { pathname, search } = useLocation()
  const [entries, setEntries] = useState<Entry[]>([])
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const nav = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const listId = useId()

  useEffect(() => {
    const bar = nav.current
    const article = bar?.closest('article')
    if (!bar || !article) return

    const sections = Array.from(article.querySelectorAll<HTMLElement>('[id][data-toc-label]'))
    setEntries(sections.map((section) => ({ id: section.id, label: section.dataset.tocLabel ?? '' })))
    setOpen(false)

    let observer: IntersectionObserver | undefined
    const update = () => {
      const line = bar.getBoundingClientRect().bottom + 18
      let nearest = sections[0]?.id ?? ''
      let nearestTop = -Infinity
      for (const section of sections) {
        const top = section.getBoundingClientRect().top
        if (top <= line && top > nearestTop) {
          nearest = section.id
          nearestTop = top
        }
      }
      setActive(nearest)
    }

    const observe = () => {
      observer?.disconnect()
      const header = document.querySelector('.site-header')
      const top = Math.min(window.innerHeight - 2, (header?.clientHeight ?? 0) + bar.offsetHeight + 17)
      observer = new IntersectionObserver(update, {
        rootMargin: `-${top}px 0px -${window.innerHeight - top - 2}px 0px`,
      })
      for (const section of sections) observer.observe(section)
      update()
    }

    const resize = new ResizeObserver(observe)
    resize.observe(bar)
    const header = document.querySelector('.site-header')
    if (header) resize.observe(header)
    window.addEventListener('resize', observe)
    observe()
    return () => {
      observer?.disconnect()
      resize.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [pathname])

  function jump(id: string) {
    const target = document.getElementById(id)
    if (!target) return
    setOpen(false)
    setActive(id)
    target.focus({ preventScroll: true })
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return (
    <nav ref={nav} className="section-toc" aria-label="On this page" data-open={open}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}>
      <div className="section-toc-inner">
        <span className="section-toc-label">On this page</span>
        <button ref={toggle} className="section-toc-toggle" type="button" aria-expanded={open} aria-controls={listId}
          onClick={() => setOpen(!open)}>
          On this page <span aria-hidden="true">{open ? '−' : '+'}</span>
        </button>
        <ul id={listId}>
          {entries.map(({ id, label }) => (
            <li key={id}>
              <Link to={{ pathname, search, hash: id }} aria-current={active === id ? 'location' : undefined} onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
                event.preventDefault()
                jump(id)
              }}>{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
