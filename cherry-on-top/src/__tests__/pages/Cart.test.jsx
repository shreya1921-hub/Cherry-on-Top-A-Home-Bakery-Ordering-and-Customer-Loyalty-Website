import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Cart from '../../pages/Cart.jsx'
import { useCartStore } from '../../store/cartStore.js'

const cake = { key: 'k1', productId: 1, name: 'Chocolate Truffle Cake', category: 'Cakes', size: '1 kg', price: 1200, flavour: 'Chocolate', message: 'Hi Riya', qty: 1 }
const brownie = { key: 'k2', productId: 3, name: 'Fudge Brownie', category: 'Brownies', size: 'Box of 4', price: 650, flavour: 'Chocolate', message: '', qty: 2 }
const renderCart = () => render(<MemoryRouter><Cart /></MemoryRouter>)

beforeEach(() => useCartStore.setState({ items: [] }))

describe('Cart page', () => {
  it('shows a friendly message when the cart is empty', () => {
    renderCart()
    expect(screen.getByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse the menu' })).toHaveAttribute('href', '/menu')
  })

  it('lists every item with size, flavour and message', () => {
    useCartStore.setState({ items: [cake, brownie] })
    renderCart()
    expect(screen.getByRole('heading', { name: 'Chocolate Truffle Cake' })).toBeInTheDocument()
    expect(screen.getByText(/1 kg · Chocolate · "Hi Riya"/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Fudge Brownie' })).toBeInTheDocument()
  })

  it('shows the total and the 50% advance', () => {
    useCartStore.setState({ items: [cake, brownie] }) // 1200 + 2 x 650 = 2500
    renderCart()
    const summary = screen.getByRole('complementary')
    expect(within(summary).getByText('Total').closest('p')).toHaveTextContent('₹2500')
    expect(within(summary).getByText(/Advance to pay/).closest('p')).toHaveTextContent('₹1250')
  })

  it('changing the quantity updates the totals', async () => {
    useCartStore.setState({ items: [cake] })
    renderCart()
    await userEvent.click(screen.getByLabelText('Increase quantity'))
    expect(useCartStore.getState().items[0].qty).toBe(2)
    expect(within(screen.getByRole('complementary')).getByText('Total').closest('p')).toHaveTextContent('₹2400')
  })

  it('removes one item and keeps the other', async () => {
    useCartStore.setState({ items: [cake, brownie] })
    renderCart()
    await userEvent.click(screen.getByRole('button', { name: 'Remove Fudge Brownie' }))
    expect(screen.queryByRole('heading', { name: 'Fudge Brownie' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Chocolate Truffle Cake' })).toBeInTheDocument()
  })

  it('shows the empty message after the last item is removed', async () => {
    useCartStore.setState({ items: [cake] })
    renderCart()
    await userEvent.click(screen.getByRole('button', { name: 'Remove Chocolate Truffle Cake' }))
    expect(screen.getByRole('heading', { name: 'Your cart is empty' })).toBeInTheDocument()
  })

  it('has a button to continue to checkout', () => {
    useCartStore.setState({ items: [cake] })
    renderCart()
    expect(screen.getByRole('link', { name: 'Proceed to checkout' })).toHaveAttribute('href', '/checkout')
  })
})
