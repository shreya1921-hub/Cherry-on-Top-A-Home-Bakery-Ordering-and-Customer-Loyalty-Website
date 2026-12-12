import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ErrorBoundary from '../../components/ErrorBoundary.jsx'

let shouldCrash = true
const Bomb = () => {
  if (shouldCrash) throw new Error('boom')
  return <p>Everything is fine</p>
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldCrash = true
    jest.spyOn(console, 'error').mockImplementation(() => {}) // React logs the crash; keep the test output clean
  })
  afterEach(() => jest.restoreAllMocks())

  it('shows children normally when nothing is wrong', () => {
    shouldCrash = false
    render(<ErrorBoundary><Bomb /></ErrorBoundary>)
    expect(screen.getByText('Everything is fine')).toBeInTheDocument()
  })
  it('shows a friendly message instead of a blank page when a child crashes', () => {
    render(<ErrorBoundary><Bomb /></ErrorBoundary>)
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.getByRole('link', { name: 'Go to home' })).toHaveAttribute('href', '/')
  })
  it('Try again shows the page again once the problem is gone', async () => {
    render(<ErrorBoundary><Bomb /></ErrorBoundary>)
    shouldCrash = false
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(screen.getByText('Everything is fine')).toBeInTheDocument()
  })
})
