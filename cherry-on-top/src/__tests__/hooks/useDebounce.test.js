import { renderHook, act } from '@testing-library/react'
import useDebounce from '../../hooks/useDebounce.js'

describe('useDebounce', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('keeps the old value until the user stops typing', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), { initialProps: { value: 'a' } })
    expect(result.current).toBe('a')
    rerender({ value: 'ab' })
    act(() => { jest.advanceTimersByTime(200) })
    expect(result.current).toBe('a') // still waiting
    act(() => { jest.advanceTimersByTime(150) })
    expect(result.current).toBe('ab')
  })

  it('restarts the timer when the value changes again', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), { initialProps: { value: 'a' } })
    rerender({ value: 'ab' })
    act(() => { jest.advanceTimersByTime(250) })
    rerender({ value: 'abc' })
    act(() => { jest.advanceTimersByTime(250) })
    expect(result.current).toBe('a')
    act(() => { jest.advanceTimersByTime(100) })
    expect(result.current).toBe('abc')
  })
})
