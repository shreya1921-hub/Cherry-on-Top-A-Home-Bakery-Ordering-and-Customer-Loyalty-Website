import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import InputField from '../components/InputField.jsx'

// One form for both: <Login /> for customers, <Login baker /> for the baker
export default function Login({ baker = false }) {
  const { login, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const firstRef = useRef(null)

  useEffect(() => firstRef.current?.focus(), [])

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.identifier.trim() || !form.password) {
      setError(baker ? 'Please enter the baker email and password.' : 'Please enter your mobile/email and password.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const user = await login(form.identifier, form.password)
      if (baker && user.role !== 'admin') {
        logout()
        setError('This is not a baker account. Customers can log in from the Login page.')
        return
      }
      const fallback = user.role === 'admin' ? '/admin' : '/account'
      navigate(location.state?.from ?? fallback, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="section container auth">
      <form className="card pad" onSubmit={handleSubmit} noValidate>
        <h1>{baker ? 'Baker login' : 'Welcome back'}</h1>
        <InputField id="identifier" label={baker ? 'Baker email' : 'Mobile number or email'} ref={firstRef}
          value={form.identifier} onChange={handleChange} autoComplete="username" />
        <InputField id="password" label="Password" type="password"
          value={form.password} onChange={handleChange} autoComplete="current-password" />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Logging in...' : 'Login'}</button>
        {!baker && <p className="center">New here? <Link to="/signup">Create an account</Link></p>}
      </form>
    </section>
  )
}
