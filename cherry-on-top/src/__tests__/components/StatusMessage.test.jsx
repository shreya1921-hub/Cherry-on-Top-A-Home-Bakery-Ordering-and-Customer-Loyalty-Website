import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'

describe('Loader and ErrorBox', () => {
  it('Loader announces that something is loading', () => {
    render(<Loader text="Loading our menu..." />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading our menu...')
  })
  it('ErrorBox shows the message as an alert', () => {
    render(<ErrorBox message="Cannot reach the server." />)
    expect(screen.getByRole('alert')).toHaveTextContent('Cannot reach the server.')
    expect(screen.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument()
  })
  it('ErrorBox Retry button calls onRetry', async () => {
    const onRetry = jest.fn()
    render(<ErrorBox message="Oops" onRetry={onRetry} />)
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
