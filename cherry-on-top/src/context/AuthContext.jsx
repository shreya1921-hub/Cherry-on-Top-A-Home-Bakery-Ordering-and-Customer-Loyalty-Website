import { createContext, useContext, useCallback, useMemo, useEffect } from 'react'
import { API_URL } from '../config.js'
import useLocalStorage from '../hooks/useLocalStorage.js'

const AuthContext = createContext(null)

// small helper around fetch (async/await + error handling)
async function api(path, options) {
  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error('Cannot reach the server. Start the project with: npm run dev')
  }
  if (!res.ok) throw new Error('Something went wrong on the server. Please try again.')
  return res.json()
}

export function AuthProvider({ children }) {
  // Customer and baker logins are stored SEPARATELY, so both can be open in different tabs
  const [user, setUser] = useLocalStorage('cot_user', null)
  const [admin, setAdmin] = useLocalStorage('cot_admin', null)

  // older versions saved the baker under the customer key - move it
  useEffect(() => {
    if (user?.role === 'admin') {
      setAdmin(user)
      setUser(null)
    }
  }, [user, setUser, setAdmin])

  const signup = useCallback(async ({ name, mobile, email, password }) => {
    const cleanEmail = email.trim().toLowerCase()
    // One mobile number / one email = one account
    const [byMobile, byEmail] = await Promise.all([
      api(`/users?mobile=${mobile}`),
      api(`/users?email=${encodeURIComponent(cleanEmail)}`),
    ])
    if (byMobile.length) throw new Error('This mobile number is already registered. Please log in.')
    if (byEmail.length) throw new Error('This email is already registered. Please log in.')

    const created = await api('/users', {
      method: 'POST',
      body: JSON.stringify({
        name: name.trim(),
        mobile,
        email: cleanEmail,
        password,
        role: 'customer',
        createdAt: new Date().toISOString(),
      }),
    })
    const { password: _pw, ...safeUser } = created
    setUser(safeUser)
    return safeUser
  }, [setUser])

  const login = useCallback(async (identifier, password) => {
    const id = identifier.trim().toLowerCase()
    const query = id.includes('@') ? `email=${encodeURIComponent(id)}` : `mobile=${id}`
    const found = await api(`/users?${query}`)
    if (!found.length || found[0].password !== password) {
      throw new Error('Incorrect mobile/email or password.')
    }
    const { password: _pw, ...safeUser } = found[0]
    if (safeUser.role === 'admin') setAdmin(safeUser)
    else setUser(safeUser)
    return safeUser
  }, [setUser, setAdmin])

  const logout = useCallback(() => setUser(null), [setUser])
  const logoutAdmin = useCallback(() => setAdmin(null), [setAdmin])

  const value = useMemo(
    () => ({ user, admin, signup, login, logout, logoutAdmin }),
    [user, admin, signup, login, logout, logoutAdmin],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
