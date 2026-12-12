import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import QuantityCounter from '../../components/QuantityCounter.jsx'

describe('QuantityCounter', () => {
  it('starts at 1 and tells the parent when it changes', async () => {
    const onChange = jest.fn()
    render(<QuantityCounter onChange={onChange} />)
    expect(screen.getByRole('status')).toHaveTextContent('1')
    await userEvent.click(screen.getByLabelText('Increase quantity'))
    expect(screen.getByRole('status')).toHaveTextContent('2')
    expect(onChange).toHaveBeenLastCalledWith(2)
  })
  it('cannot go below the minimum', () => {
    render(<QuantityCounter initial={1} min={1} />)
    expect(screen.getByLabelText('Decrease quantity')).toBeDisabled()
  })
  it('cannot go above the maximum', async () => {
    render(<QuantityCounter initial={9} max={10} />)
    await userEvent.click(screen.getByLabelText('Increase quantity'))
    expect(screen.getByRole('status')).toHaveTextContent('10')
    expect(screen.getByLabelText('Increase quantity')).toBeDisabled()
  })
})
