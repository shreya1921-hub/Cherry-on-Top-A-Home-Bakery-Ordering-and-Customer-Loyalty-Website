import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../../context/AuthContext.jsx'
import ProtectedRoute from '../../components/ProtectedRoute.jsx'

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route element={<ProtectedRoute role="customer" />}><Route path="/account" element={<p>Account page</p>} /></Route>
          <Route element={<ProtectedRoute role="admin" />}><Route path="/admin" element={<p>Baker page</p>} /></Route>
          <Route path="/login" element={<p>Login page</p>} />
          <Route path="/baker-login" element={<p>Baker login page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )

const customer = { id: 2, name: 'Riya', mobile: '9876543210', role: 'customer' }
const admin = { id: 1, name: 'Baker', role: 'admin' }

describe('ProtectedRoute', () => {
  it('sends a visitor who is not logged in to the login page', () => {
    renderAt('/account')
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })
  it('lets a logged-in customer in', () => {
    localStorage.setItem('cot_user', JSON.stringify(customer))
    renderAt('/account')
    expect(screen.getByText('Account page')).toBeInTheDocument()
  })
  it('sends a visitor to the BAKER login when a baker page is opened', () => {
    renderAt('/admin')
    expect(screen.getByText('Baker login page')).toBeInTheDocument()
  })
  it('a customer login does not open baker pages', () => {
    localStorage.setItem('cot_user', JSON.stringify(customer))
    renderAt('/admin')
    expect(screen.getByText('Baker login page')).toBeInTheDocument()
  })
  it('lets the baker in with the baker login', () => {
    localStorage.setItem('cot_admin', JSON.stringify(admin))
    renderAt('/admin')
    expect(screen.getByText('Baker page')).toBeInTheDocument()
  })
})
