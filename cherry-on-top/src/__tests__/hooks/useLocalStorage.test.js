import { renderHook, act } from '@testing-library/react'
import useLocalStorage from '../../hooks/useLocalStorage.js'

describe('useLocalStorage', () => {
  it('uses the initial value when nothing is saved', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'start'))
    expect(result.current[0]).toBe('start')
  })
  it('saves changes as JSON', () => {
    const { result } = renderHook(() => useLocalStorage('user', null))
    act(() => result.current[1]({ name: 'Riya' }))
    expect(result.current[0]).toEqual({ name: 'Riya' })
    expect(JSON.parse(localStorage.getItem('user'))).toEqual({ name: 'Riya' })
  })
  it('reads a value that was saved earlier', () => {
    localStorage.setItem('sort', JSON.stringify('price-low'))
    const { result } = renderHook(() => useLocalStorage('sort', 'default'))
    expect(result.current[0]).toBe('price-low')
  })
  it('removes the key when the value becomes null (logout)', () => {
    localStorage.setItem('user', JSON.stringify({ a: 1 }))
    const { result } = renderHook(() => useLocalStorage('user', null))
    act(() => result.current[1](null))
    expect(localStorage.getItem('user')).toBeNull()
  })
  it('falls back to the initial value if saved data is broken', () => {
    localStorage.setItem('bad', '{not json')
    const { result } = renderHook(() => useLocalStorage('bad', 'safe'))
    expect(result.current[0]).toBe('safe')
  })
})
