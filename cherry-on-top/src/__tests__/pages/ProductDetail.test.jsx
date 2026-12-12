import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProductDetail from '../../pages/ProductDetail.jsx'
import { useCartStore } from '../../store/cartStore.js'
import { useToastStore } from '../../store/toastStore.js'

const product = {
  id: 1, name: 'Strawberry Vanilla Cake', category: 'Cakes', eggless: true, description: 'Fresh cream and strawberries.',
  flavours: ['Strawberry', 'Vanilla'], sizes: [{ label: '500 g', price: 650 }, { label: '1 kg', price: 1200 }],
}
const renderPage = (id = 1) =>
  render(
    <MemoryRouter initialEntries={[`/menu/${id}`]}>
      <Routes><Route path="/menu/:id" element={<ProductDetail />} /></Routes>
    </MemoryRouter>,
  )

beforeEach(() => {
  useCartStore.setState({ items: [] })
  useToastStore.setState({ toasts: [] })
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(product) }))
})

describe('Product page', () => {
  it('loads the product that is in the address (dynamic route /menu/:id)', async () => {
    renderPage(1)
    expect(await screen.findByRole('heading', { name: 'Strawberry Vanilla Cake' })).toBeInTheDocument()
    expect(global.fetch.mock.calls[0][0]).toMatch(/\/products\/1$/)
  })

  it('says so when the product does not exist', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 404 }))
    renderPage(99)
    expect(await screen.findByText('This item does not exist.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Back to menu/ })).toBeInTheDocument()
  })

  it('the first flavour is already selected, so Add to cart always works', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Strawberry Vanilla Cake' })
    expect(screen.getByLabelText('Flavour')).toHaveValue('Strawberry')
  })

  it('the total follows the chosen size and quantity', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Strawberry Vanilla Cake' })
    expect(screen.getByText(/Total:/)).toHaveTextContent('₹650')
    await userEvent.selectOptions(screen.getByLabelText('Size'), '1')
    expect(screen.getByText(/Total:/)).toHaveTextContent('₹1200')
    await userEvent.click(screen.getByLabelText('Increase quantity'))
    expect(screen.getByText(/Total:/)).toHaveTextContent('₹2400')
  })

  it('Add to cart puts the choices in the cart, shows a toast and a Go to cart link', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Strawberry Vanilla Cake' })
    await userEvent.selectOptions(screen.getByLabelText('Size'), '1')
    await userEvent.selectOptions(screen.getByLabelText('Flavour'), 'Vanilla')
    await userEvent.type(screen.getByLabelText('Message on cake (optional)'), '  Happy Birthday Riya  ')
    await userEvent.click(screen.getByLabelText('Increase quantity'))
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))

    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0]).toMatchObject({
      productId: 1, name: 'Strawberry Vanilla Cake', size: '1 kg', price: 1200, flavour: 'Vanilla', message: 'Happy Birthday Riya', qty: 2,
    })
    expect(useToastStore.getState().toasts[0].message).toMatch(/added to cart/)
    expect(screen.getByRole('link', { name: 'Go to cart' })).toHaveAttribute('href', '/cart')
  })

  it('adding the same cake again increases the quantity instead of a second line', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Strawberry Vanilla Cake' })
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].qty).toBe(2)
  })
})
