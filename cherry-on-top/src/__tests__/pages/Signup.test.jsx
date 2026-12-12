import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../../context/AuthContext.jsx'
import Signup from '../../pages/Signup.jsx'

const json = (data, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) })
const renderSignup = () =>
  render(
    <MemoryRouter initialEntries={['/signup']}>
      <AuthProvider>
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/account" element={<p>Account page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
const fill = async ({ name, mobile, email, password }) => {
  if (name) await userEvent.type(screen.getByLabelText('Full name'), name)
  if (mobile) await userEvent.type(screen.getByLabelText('Mobile number'), mobile)
  if (email) await userEvent.type(screen.getByLabelText('Email'), email)
  if (password) await userEvent.type(screen.getByLabelText('Password'), password)
}
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Sign up' }))

beforeEach(() => {
  global.fetch = jest.fn((url, opts) => (opts?.method === 'POST' ? json({ id: 9, ...JSON.parse(opts.body) }, 201) : json([])))
})

describe('Signup page', () => {
  it('puts the cursor in the first box when the page opens', () => {
    renderSignup()
    expect(screen.getByLabelText('Full name')).toHaveFocus()
  })

  it('shows an error under every empty field and creates nothing', async () => {
    renderSignup()
    await submit()
    expect(screen.getByText('Please enter your name.')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid 10-digit mobile number.')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(screen.getByText('Password must be at least 6 characters.')).toBeInTheDocument()
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('only accepts digits in the mobile box, up to 10', async () => {
    renderSignup()
    await userEvent.type(screen.getByLabelText('Mobile number'), 'ab98765xyz43210999')
    expect(screen.getByLabelText('Mobile number')).toHaveValue('9876543210')
  })

  it('clears an error as soon as the user starts fixing that field', async () => {
    renderSignup()
    await submit()
    await userEvent.type(screen.getByLabelText('Full name'), 'R')
    expect(screen.queryByText('Please enter your name.')).not.toBeInTheDocument()
  })

  it('rejects a mobile number that is not valid', async () => {
    renderSignup()
    await fill({ name: 'Riya', mobile: '12345', email: 'riya@example.com', password: '123456' })
    await submit()
    expect(screen.getByText('Enter a valid 10-digit mobile number.')).toBeInTheDocument()
  })

  it('stops a second account with the same mobile number', async () => {
    global.fetch = jest.fn((url) => json(url.includes('mobile=') ? [{ id: 2 }] : []))
    renderSignup()
    await fill({ name: 'Riya', mobile: '9876543210', email: 'riya@example.com', password: '123456' })
    await submit()
    expect(await screen.findByText(/This mobile number is already registered/)).toBeInTheDocument()
    expect(screen.queryByText('Account page')).not.toBeInTheDocument()
  })

  it('stops a second account with the same email', async () => {
    global.fetch = jest.fn((url) => json(url.includes('email=') ? [{ id: 2 }] : []))
    renderSignup()
    await fill({ name: 'Riya', mobile: '9876543210', email: 'riya@example.com', password: '123456' })
    await submit()
    expect(await screen.findByText(/This email is already registered/)).toBeInTheDocument()
  })

  it('creates the account, logs in and opens My Account', async () => {
    renderSignup()
    await fill({ name: 'Riya Sharma', mobile: '9876543210', email: 'Riya@Example.com', password: '123456' })
    await submit()
    expect(await screen.findByText('Account page')).toBeInTheDocument()
    const post = global.fetch.mock.calls.find(([, o]) => o?.method === 'POST')
    const body = JSON.parse(post[1].body)
    expect(body).toMatchObject({ name: 'Riya Sharma', mobile: '9876543210', email: 'riya@example.com', role: 'customer' }) // email saved in lower case
    expect(JSON.parse(localStorage.getItem('cot_user'))).not.toHaveProperty('password')
  })

  it('shows a friendly message if the server is not running', async () => {
    global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')))
    renderSignup()
    await fill({ name: 'Riya', mobile: '9876543210', email: 'riya@example.com', password: '123456' })
    await submit()
    expect(await screen.findByText(/Cannot reach the server/)).toBeInTheDocument()
  })
})
