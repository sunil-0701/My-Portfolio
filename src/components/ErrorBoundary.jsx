import { Component, createRef } from 'react'
import Button from './ui/Button'
import { SITE } from '../config/site'

export default class ErrorBoundary extends Component {
  state = { failed: false }
  headingRef = createRef()

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.headingRef.current?.focus({ preventScroll: true })
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <main aria-labelledby="error-heading" className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-6 pt-[max(3rem,env(safe-area-inset-top))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(3rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))] text-paper">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">Portfolio unavailable</p>
        <h1 id="error-heading" ref={this.headingRef} tabIndex={-1} className="font-display text-3xl">Something interrupted the page.</h1>
        <p className="leading-7 text-muted">Try the portfolio again, reload the page, or use the contact links below.</p>
        <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <Button onClick={() => this.setState({ failed: false })} variant="outline">Retry page</Button>
          <Button onClick={() => window.location.reload()} variant="outline">Reload page</Button>
          <Button href={`mailto:${SITE.email}`} variant="outline">Email {SITE.firstName}</Button>
          <Button href={SITE.github} target="_blank" variant="quiet">View GitHub</Button>
        </div>
      </main>
    )
  }
}
