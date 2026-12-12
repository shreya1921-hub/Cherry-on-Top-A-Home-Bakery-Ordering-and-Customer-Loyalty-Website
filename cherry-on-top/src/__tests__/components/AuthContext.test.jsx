import { renderHook, act } from '@testing-library/react'
import { AuthProvider, useAuth } from '../../context/AuthContext.jsx'

const json = (data) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(data) })
const users = {
  'admin@cherryontop.com': [{ id: 1, name: 'Baker', email: 'admin@cherryontop.com', password: 'admin123', role: 'admin' }],
  'riya@example.com': [{ id: 2, name: 'Riya', mobile: '9876543210', email: 'riya@example.com', password: '123456', role: 'customer' }],
}
const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>

beforeEach(() => {
  global.fetch = jest.fn((url, opts) => {
    if (opts?.method === 'POST') return json({ id: 9, ...JSON.parse(opts.body) })
    const email = decodeURIComponent((url.match(/email=([^&]+)/) || [])[1] || '')
    const mobile = (url.match(/mobile=(\d+)/) || [])[1]
    if (email) return json(users[email] ?? [])
    if (mobile === '9876543210') return json(users['riya@example.com'])
    return json([])
  })
})

describe('AuthContext', () => {
  it('starts with nobody logged in', () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    expect(result.current.user).toBeNull()
    expect(result.current.admin).toBeNull()
  })

  it('logs a customer in with email and never keeps the password', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(() => result.current.login('riya@example.com', '123456'))
    expect(result.current.user.name).toBe('Riya')
    expect(result.current.user).not.toHaveProperty('password')
    expect(JSON.parse(localStorage.getItem('cot_user')).mobile).toBe('9876543210')
  })

  it('also logs in with a mobile number', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(() => result.current.login('9876543210', '123456'))
    expect(result.current.user.name).toBe('Riya')
  })

  it('rejects a wrong password', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await expect(act(() => result.current.login('riya@example.com', 'wrong'))).rejects.toThrow('Incorrect mobile/email or password.')
    expect(result.current.user).toBeNull()
  })

  it('rejects an unknown user', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await expect(act(() => result.current.login('nobody@example.com', '123456'))).rejects.toThrow('Incorrect')
  })

  it('keeps the baker and the customer logged in at the same time, in separate storage keys', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(() => result.current.login('admin@cherryontop.com', 'admin123'))
    await act(() => result.current.login('riya@example.com', '123456'))
    expect(result.current.admin.role).toBe('admin')
    expect(result.current.user.role).toBe('customer')
    expect(localStorage.getItem('cot_admin')).not.toBeNull()
    expect(localStorage.getItem('cot_user')).not.toBeNull()
  })

  it('customer logout leaves the baker logged in, and the other way round', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(() => result.current.login('admin@cherryontop.com', 'admin123'))
    await act(() => result.current.login('riya@example.com', '123456'))
    act(() => result.current.logout())
    expect(result.current.user).toBeNull()
    expect(result.current.admin).not.toBeNull()
    act(() => result.current.logoutAdmin())
    expect(result.current.admin).toBeNull()
  })

  it('signup refuses a mobile number that already has an account', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await expect(act(() => result.current.signup({ name: 'X', mobile: '9876543210', email: 'new@example.com', password: '123456' })))
      .rejects.toThrow('This mobile number is already registered')
    expect(global.fetch.mock.calls.some(([, o]) => o?.method === 'POST')).toBe(false) // nothing was created
  })

  it('signup refuses an email that already has an account', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await expect(act(() => result.current.signup({ name: 'X', mobile: '9000000000', email: 'Riya@Example.com', password: '123456' })))
      .rejects.toThrow('This email is already registered')
  })

  it('signup creates the account and logs the new customer in', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper })
    await act(() => result.current.signup({ name: 'Meena', mobile: '9000000000', email: 'meena@example.com', password: '123456' }))
    expect(result.current.user.name).toBe('Meena')
    expect(result.current.user).not.toHaveProperty('password')
  })
})
