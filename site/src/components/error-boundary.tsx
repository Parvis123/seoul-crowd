import { Component, type ReactNode } from 'react'

import { LoadFailed } from '@/components/load-failed'

/**
 * Catches a screen that could not be drawn, most often because its code could
 * not be fetched with no connection, and shows the "didn't load" message in
 * its place instead of leaving the page blank. Give it a `key` to try again
 * when the reader moves on.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <LoadFailed /> : this.props.children
  }
}
