import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import InputField from '../components/InputField.jsx'
import { validateSignup } from '../utils/validators.js'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', mobile: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const nameRef = useRef(null)

  useEffect(() => nameRef.current?.focus(), [])

  const handleChange = (e) => {
    const { name, value } = e.target
    // mobile accepts digits only, max 10
    const clean = name === 'mobile' ? value.replace(/\D/g, '').slice(0, 10) : value
    setForm((f) => ({ ...f, [name]: clean }))
    setErrors((er) => ({ ...er, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validateSignup(form)
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    setServerError('')
    try {
      await signup(form) // also checks duplicate mobile/email
      navigate('/account', { replace: true })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="section container auth">
      <form className="card pad" onSubmit={handleSubmit} noValidate>
        <h1>Create your account</h1>
        <p className="muted">One account per mobile number and email.</p>
        <InputField id="name" label="Full name" ref={nameRef} value={form.name} onChange={handleChange} error={errors.name} autoComplete="name" />
        <InputField id="mobile" label="Mobile number" inputMode="numeric" value={form.mobile} onChange={handleChange} error={errors.mobile} hint="10 digits" autoComplete="tel" />
        <InputField id="email" label="Email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" />
        <InputField id="password" label="Password" type="password" value={form.password} onChange={handleChange} error={errors.password} hint="At least 8 characters" autoComplete="new-password" />
        {serverError && <p className="error" role="alert">{serverError}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Creating...' : 'Sign up'}</button>
        <p className="center">Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </section>
  )
}
