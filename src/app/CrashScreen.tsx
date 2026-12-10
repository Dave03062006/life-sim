import { Component, type ReactNode } from 'react'
import { setAsideSave } from './store'

/** Catches a render crash (say, from a save the check missed) so the player is never left on a blank page. */
export class CrashScreen extends Component<{ children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false }

  static getDerivedStateFromError() {
    return { crashed: true }
  }

  render() {
    if (!this.state.crashed) return this.props.children
    const restart = () => void setAsideSave().catch(() => {}).finally(() => location.reload())
    return (
      <main className="crash" role="alert">
        <h1>Something went wrong</h1>
        <p>The game hit a problem it can't recover from. Your save is kept aside, not deleted, and you can start a new life.</p>
        <button type="button" className="primary" onClick={restart}>Set this save aside</button>
        <button type="button" className="ghost" onClick={() => location.reload()}>Try again</button>
      </main>
    )
  }
}
