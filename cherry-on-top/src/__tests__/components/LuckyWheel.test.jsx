import { render, screen, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LuckyWheel from '../../components/LuckyWheel.jsx'
import { PRIZES } from '../../utils/loyalty.js'

describe('LuckyWheel', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())
  const click = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

  it('shows all 7 gifts on the wheel', () => {
    render(<LuckyWheel onSpin={jest.fn()} onFinished={jest.fn()} />)
    PRIZES.forEach((p) => expect(screen.getByText(p)).toBeInTheDocument())
  })

  it('saves the result first, then reports the same gift after the spin ends', async () => {
    const onSpin = jest.fn().mockResolvedValue()
    const onFinished = jest.fn()
    render(<LuckyWheel onSpin={onSpin} onFinished={onFinished} />)

    await click.click(screen.getByRole('button', { name: 'Spin the wheel' }))
    expect(onSpin).toHaveBeenCalledTimes(1)
    const prize = onSpin.mock.calls[0][0]
    expect(PRIZES).toContain(prize)
    expect(onFinished).not.toHaveBeenCalled() // the wheel is still turning

    await act(async () => { jest.advanceTimersByTime(4300) })
    expect(onFinished).toHaveBeenCalledWith(prize)
  })

  it('cannot be spun twice while it is turning', async () => {
    const onSpin = jest.fn().mockResolvedValue()
    render(<LuckyWheel onSpin={onSpin} onFinished={jest.fn()} />)
    await click.click(screen.getByRole('button', { name: 'Spin the wheel' }))
    expect(screen.getByRole('button', { name: 'Spinning...' })).toBeDisabled()
  })

  it('does not turn if saving the result fails (so no free spin is lost or repeated)', async () => {
    jest.useRealTimers() // this test does not need the fake clock
    const onSpin = jest.fn().mockRejectedValue(new Error('server down'))
    const onFinished = jest.fn()
    render(<LuckyWheel onSpin={onSpin} onFinished={onFinished} />)
    await userEvent.click(screen.getByRole('button', { name: 'Spin the wheel' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Spin the wheel' })).toBeEnabled())
    expect(onFinished).not.toHaveBeenCalled()
  })

  it('every gift can be picked (equal chances)', async () => {
    const seen = new Set()
    for (let i = 0; i < 120 && seen.size < PRIZES.length; i += 1) {
      const onSpin = jest.fn().mockResolvedValue()
      const { unmount } = render(<LuckyWheel onSpin={onSpin} onFinished={jest.fn()} />)
      await click.click(screen.getByRole('button', { name: 'Spin the wheel' }))
      seen.add(onSpin.mock.calls[0][0])
      unmount()
    }
    expect(seen.size).toBe(PRIZES.length)
  })
})
