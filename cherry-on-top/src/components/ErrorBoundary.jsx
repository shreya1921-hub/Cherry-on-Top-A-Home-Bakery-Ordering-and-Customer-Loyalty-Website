import { Component } from 'react'

// Production best practice: if a component crashes, show a friendly message instead of a blank page.
// (Error boundaries must be class components.)
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught an error:', error, info?.componentStack)
  }

  reset = () => this.setState({ error: null })

  render() {
    if (!this.state.error) return this.props.children
    return (
      <section className="section container center" role="alert">
        <p className="script big">Oops!</p>
        <h1>Something went wrong</h1>
        <p>This page ran into a problem. You can try again or go back to the home page.</p>
        <div className="actions" style={{ justifyContent: 'center' }}>
          <button className="btn" onClick={this.reset}>Try again</button>
          <a className="btn btn-outline" href="/">Go to home</a>
        </div>
      </section>
    )
  }
}
