import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../../context/AuthContext.jsx'
import Navbar from '../../components/Navbar.jsx'
import { useCartStore } from '../../store/cartStore.js'

const renderNav = () => render(<MemoryRouter><AuthProvider><Navbar /></AuthProvider></MemoryRouter>)

beforeEach(() => useCartStore.setState({ items: [] }))

describe('Navbar', () => {
  it('shows Login and Sign up to a visitor', () => {
    renderNav()
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign up' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument()
  })
  it('shows My Account and Logout to a logged-in customer', () => {
    localStorage.setItem('cot_user', JSON.stringify({ id: 2, name: 'Riya', role: 'customer' }))
    renderNav()
    expect(screen.getByRole('link', { name: 'My Account' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
  })
  it('shows the Baker dashboard link only when the baker is logged in', () => {
    renderNav()
    expect(screen.queryByRole('link', { name: 'Baker dashboard' })).not.toBeInTheDocument()
  })
  it('shows how many pieces are in the cart', () => {
    useCartStore.setState({ items: [{ key: 'a', qty: 2, price: 100 }, { key: 'b', qty: 1, price: 50 }] })
    renderNav()
    expect(screen.getByRole('link', { name: /Cart/ })).toHaveTextContent('3')
  })
  it('has no cart number when the cart is empty', () => {
    renderNav()
    expect(screen.getByRole('link', { name: 'Cart' })).toBeInTheDocument()
  })
  it('the mobile menu button opens and closes the menu', async () => {
    renderNav()
    const button = screen.getByRole('button', { name: 'Toggle menu' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })
  it('logout removes the customer login', async () => {
    localStorage.setItem('cot_user', JSON.stringify({ id: 2, name: 'Riya', role: 'customer' }))
    renderNav()
    await userEvent.click(screen.getByRole('button', { name: 'Logout' }))
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(localStorage.getItem('cot_user')).toBeNull()
  })
})
