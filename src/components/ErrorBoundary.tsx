import { Component, type ReactNode } from 'react'

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    console.error('The Pauline Witness could not render a page.')
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <main className="max-w-cover mx-auto px-5 sm:px-10 py-24">
        <h1 className="font-display text-5xl text-ink">This page couldn’t open.</h1>
        <p className="mt-5 text-ink-2">Reload the page to try again.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-8 px-5 py-3 bg-ink text-paper font-mono text-[11px] uppercase"
        >
          Reload page
        </button>
      </main>
    )
  }
}
