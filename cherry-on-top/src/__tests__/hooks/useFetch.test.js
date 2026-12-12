import { renderHook, waitFor, act } from '@testing-library/react'
import useFetch from '../../hooks/useFetch.js'

const ok = (data) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(data) })

describe('useFetch', () => {
  it('starts loading, then returns the data', async () => {
    global.fetch = jest.fn(() => ok([{ id: 1 }]))
    const { result } = renderHook(() => useFetch('/products'))
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual([{ id: 1 }])
    expect(result.current.error).toBeNull()
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3001/products', expect.any(Object))
  })

  it('uses a full URL as it is (third-party APIs)', async () => {
    global.fetch = jest.fn(() => ok({}))
    renderHook(() => useFetch('https://api.example.com/x'))
    await waitFor(() => expect(global.fetch).toHaveBeenCalled())
    expect(global.fetch.mock.calls[0][0]).toBe('https://api.example.com/x')
  })

  it('reports "Not found" for a 404', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 404 }))
    const { result } = renderHook(() => useFetch('/products/99'))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Not found')
  })

  it('gives a friendly message when the server is not running', async () => {
    global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')))
    const { result } = renderHook(() => useFetch('/products'))
    await waitFor(() => expect(result.current.error).toMatch(/Cannot reach the server/))
  })

  it('retry() asks the server again', async () => {
    global.fetch = jest.fn()
      .mockImplementationOnce(() => Promise.reject(new TypeError('Failed to fetch')))
      .mockImplementationOnce(() => ok(['fresh']))
    const { result } = renderHook(() => useFetch('/products'))
    await waitFor(() => expect(result.current.error).not.toBeNull())
    act(() => result.current.retry())
    await waitFor(() => expect(result.current.data).toEqual(['fresh']))
    expect(result.current.error).toBeNull()
    expect(global.fetch).toHaveBeenCalledTimes(2)
  })
})
