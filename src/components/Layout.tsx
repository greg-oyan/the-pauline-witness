import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { readingPath } from '../readingPath'
import ReadingControls from './ReadingControls'
import type { ReadingControlsHandle } from './ReadingControls'
import { useCommandPalette } from './CommandPalette'

export default function Layout() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [offline, setOffline] = useState(() => !navigator.onLine)
  const header = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const searchButton = useRef<HTMLButtonElement>(null)
  const readingControls = useRef<ReadingControlsHandle>(null)
  const palette = useCommandPalette({
    menuButton,
    searchButton,
    onReadingPreferences: () => readingControls.current?.open(),
    onTheme: (theme) => readingControls.current?.setTheme(theme),
  })

  useEffect(() => {
    const element = header.current
    if (!element) return
    const style = document.documentElement.style
    const update = () => style.setProperty('--header-height', `${element.offsetHeight}px`)
    const observer = new ResizeObserver(update)
    update()
    observer.observe(element)
    return () => {
      observer.disconnect()
      style.removeProperty('--header-height')
    }
  }, [])

  useEffect(() => {
    const updateConnection = () => setOffline(!navigator.onLine)
    window.addEventListener('online', updateConnection)
    window.addEventListener('offline', updateConnection)
    updateConnection()
    return () => {
      window.removeEventListener('online', updateConnection)
      window.removeEventListener('offline', updateConnection)
    }
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname])

  useEffect(() => {
    if (!location.hash) return
    const anchor = document.getElementById(location.hash.slice(1))
    if (!anchor) return
    const frame = requestAnimationFrame(() => {
      anchor.focus({ preventScroll: true })
      anchor.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [location.key, location.hash])

  const onHome = location.pathname === '/'

  return (
    <div className="min-h-screen flex flex-col tw-paper">
      <a
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-40 focus:bg-paper focus:px-4 focus:py-2"
      >
        Skip to main content
      </a>
      <header ref={header} className="site-header border-b border-rule bg-paper/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-cover mx-auto px-5 sm:px-10 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="group flex items-center gap-3 xl:shrink-0">
            <span className="font-display text-[22px] text-ink leading-none group-hover:text-oxblood transition duration-150">
              The Pauline Witness
            </span>
          </Link>

          <nav
            aria-label="Reading path"
            className="hidden lg:flex items-center gap-3 xl:gap-5 ml-auto"
          >
            {readingPath.map((node) => (
              <NavLink
                key={node.num}
                to={node.to}
                end={node.num === 1}
                aria-current={undefined}
                className={({ isActive }) =>
                  `relative tag transition duration-150 ${
                    isActive
                      ? 'text-ink'
                      : 'text-ink-3 hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="mr-1.5 text-ink-4">
                      {String(node.num).padStart(2, '0')}
                    </span>
                    <span>{node.shortLabel}</span>
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-0 right-0 h-px bg-ink"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center flex-shrink-0">
            <button
              ref={searchButton}
              type="button"
              aria-label="Search"
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K"
              title={palette.showShortcuts ? 'Search (Ctrl/Cmd+K)' : 'Search'}
              className="hidden md:inline-flex items-center justify-center text-ink-3 hover:text-ink hover:bg-paper-2 transition duration-150"
              onClick={(event) => palette.openSearch(event.currentTarget)}
            >
              <SearchIcon />
            </button>
            {onHome && (
              <div className="hidden lg:block">
                <Link
                  to="/letters"
                  className="px-4 py-2 ml-2 border border-ink text-ink font-mono uppercase text-[11px] tracking-[0.12em] hover:bg-ink hover:text-paper transition duration-150"
                >
                  Begin
                </Link>
              </div>
            )}
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden p-2 -mr-2 text-ink"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
                {menuOpen ? <path d="M6 6l12 12M6 18L18 6" /> : <path d="M4 8h16M4 16h16" />}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Reading path"
            className="lg:hidden border-t border-rule bg-paper"
          >
            <div className="max-w-cover mx-auto px-5 py-2 flex flex-col">
              {readingPath.map((node) => (
                <NavLink
                  key={node.num}
                  to={node.to}
                  end={node.num === 1}
                  className={({ isActive }) =>
                    `py-3.5 flex items-baseline gap-4 border-b border-rule/60 last:border-b-0 ${
                      isActive ? 'text-ink' : 'text-ink-2'
                    }`
                  }
                >
                  <span className="font-mono text-[11px] tracking-[0.12em] text-ink-4 w-6">
                    {String(node.num).padStart(2, '0')}
                  </span>
                  <span className="font-display text-lg">{node.label}</span>
                </NavLink>
              ))}
              <div className="md:hidden">
                <Link
                  to="/search"
                  className="py-3.5 flex items-center gap-3 text-ink-3"
                >
                  <SearchIcon />
                  <span className="font-display text-base">Search</span>
                </Link>
              </div>
            </div>
          </nav>
        )}
      </header>

      <div role="status">
        {offline && (
          <p className="border-b border-rule bg-paper-2 px-5 py-2 text-center text-sm text-ink">
            You’re offline. You can keep reading this copy, but reloading may not work.
          </p>
        )}
      </div>

      <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-20">
        <Outlet />
      </main>

      <footer className="site-footer border-t border-ink mt-24 bg-paper-2">
        <div className="max-w-cover mx-auto px-5 sm:px-10 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
          <section>
            <div className="tag mb-3">Colophon</div>
            <p className="font-display text-2xl text-ink leading-tight">
              The Pauline Witness
            </p>
            <p className="mt-4 font-text text-[14px] text-ink-2 leading-relaxed max-w-prose">
              An evidence-first reading. Built from the seven undisputed letters
              outward, with confidence marked on every claim and no copyrighted
              biblical text reproduced.
            </p>
          </section>

          <section>
            <div className="tag mb-3">Path</div>
            <ul className="space-y-2">
              {readingPath.map((node) => (
                <li key={node.num} className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px] text-ink-4">
                    {String(node.num).padStart(2, '0')}
                  </span>
                  <Link
                    to={node.to}
                    className="font-display text-base text-ink-2 hover:text-oxblood transition duration-150"
                  >
                    {node.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/search"
                  className="font-display text-base text-ink-2 hover:text-oxblood transition duration-150"
                >
                  Search letters, teaching, evidence cards
                </Link>
              </li>
              <li className="font-text text-[13px] text-ink-3 leading-snug">
                Chapter-and-verse references only. Read Paul in your own
                translation alongside this project.
              </li>
              <li>
                <Link to="/data" className="font-display text-base text-ink-2 hover:text-oxblood transition duration-150">
                  Data &amp; Citation
                </Link>
              </li>
              <li>
                <Link to="/style-lab" className="font-display text-base text-ink-2 hover:text-oxblood transition duration-150">
                  SBLGNT Style Lab
                </Link>
              </li>
              <li>
                <ReadingControls ref={readingControls} />
              </li>
              {palette.showShortcuts && (
                <li>
                  <button type="button" aria-haspopup="dialog"
                    className="font-display text-base text-ink-2 hover:text-oxblood transition duration-150"
                    onClick={(event) => palette.openShortcuts(event.currentTarget)}
                  >
                    Keyboard shortcuts
                  </button>
                </li>
              )}
            </ul>
          </section>
        </div>
      </footer>
      {palette.dialog}
    </div>
  )
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" strokeLinecap="round" />
    </svg>
  )
}
