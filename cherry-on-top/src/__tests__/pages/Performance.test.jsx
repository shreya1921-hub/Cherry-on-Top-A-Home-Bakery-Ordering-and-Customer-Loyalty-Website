import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Performance from '../../pages/Performance.jsx'

const renders = (id) => Number(screen.getByTestId(`renders-${id}`).textContent)

describe('Performance demo page (re-render understanding)', () => {
  it('every component renders once at the start', () => {
    render(<Performance />)
    ;['plain', 'memo', 'inline', 'callback'].forEach((id) => expect(renders(id)).toBe(1))
  })

  it('when the parent re-renders: plain and "new function" children re-render, memo ones do not', async () => {
    render(<Performance />)
    await userEvent.click(screen.getByRole('button', { name: /Re-render the parent/ }))
    expect(renders('plain')).toBe(2) // no memo: always re-renders
    expect(renders('memo')).toBe(1) // React.memo: same props, skipped
    expect(renders('inline')).toBe(2) // memo is defeated by a new function every render
    expect(renders('callback')).toBe(1) // useCallback keeps the function the same, so memo works
  })

  it('typing in an unrelated box also re-renders the parent, but not the memo children', async () => {
    render(<Performance />)
    await userEvent.type(screen.getByPlaceholderText(/typing re-renders/), 'abc')
    expect(renders('plain')).toBe(4)
    expect(renders('memo')).toBe(1)
    expect(renders('callback')).toBe(1)
  })

  it('useMemo: the slow calculation runs again only when its input changes', async () => {
    render(<Performance />)
    expect(screen.getByTestId('calc-runs')).toHaveTextContent('1')
    expect(screen.getByTestId('primes')).toHaveTextContent('17984') // primes up to 200,000
    await userEvent.click(screen.getByRole('button', { name: /Re-render the parent/ }))
    await userEvent.type(screen.getByPlaceholderText(/typing re-renders/), 'x')
    expect(screen.getByTestId('calc-runs')).toHaveTextContent('1') // still 1
    await userEvent.click(screen.getByRole('button', { name: 'Increase limit' }))
    expect(screen.getByTestId('calc-runs')).toHaveTextContent('2')
  })
})
