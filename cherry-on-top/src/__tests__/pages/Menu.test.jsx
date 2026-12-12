import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Menu from '../../pages/Menu.jsx'

const products = [
  { id: 1, name: 'Chocolate Truffle Cake', category: 'Cakes', eggless: true, description: 'Rich chocolate', flavours: ['Chocolate'], sizes: [{ label: '1 kg', price: 1200 }] },
  { id: 2, name: 'Strawberry Vanilla Cake', category: 'Cakes', eggless: true, description: 'Fresh cream', flavours: ['Strawberry', 'Vanilla'], sizes: [{ label: '1 kg', price: 600 }] },
  { id: 3, name: 'Fudge Brownie', category: 'Brownies', eggless: false, description: 'Gooey', flavours: ['Chocolate'], sizes: [{ label: 'Box of 4', price: 280 }] },
  { id: 4, name: 'Classic Cupcakes', category: 'Cupcakes', eggless: true, description: 'Soft', flavours: ['Vanilla'], sizes: [{ label: 'Box of 6', price: 360 }] },
]
const ok = (data) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(data) })
const renderMenu = () => render(<MemoryRouter><Menu /></MemoryRouter>)
const names = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

beforeEach(() => { global.fetch = jest.fn(() => ok(products)) })

describe('Menu page', () => {
  it('shows a loading message, then every product', async () => {
    renderMenu()
    expect(screen.getByText('Loading our menu...')).toBeInTheDocument()
    expect(await screen.findAllByRole('article')).toHaveLength(4)
    expect(screen.getByText('4 items found')).toBeInTheDocument()
  })

  it('search matches EVERY word you type (the "strawberry cake" bug)', async () => {
    renderMenu()
    await screen.findAllByRole('article')
    await userEvent.type(screen.getByLabelText('Search'), 'strawberry cake')
    expect(await screen.findByText('1 item found')).toBeInTheDocument()
    expect(names()).toEqual(['Strawberry Vanilla Cake'])
  })

  it('search also looks at the category and flavour', async () => {
    renderMenu()
    await screen.findAllByRole('article')
    await userEvent.type(screen.getByLabelText('Search'), 'brownie')
    expect(await screen.findByText('1 item found')).toBeInTheDocument()
  })

  it('says so when nothing matches', async () => {
    renderMenu()
    await screen.findAllByRole('article')
    await userEvent.type(screen.getByLabelText('Search'), 'pizza')
    expect(await screen.findByText(/No items match your search/)).toBeInTheDocument()
  })

  it('the clear button empties the search and shows everything again', async () => {
    renderMenu()
    await screen.findAllByRole('article')
    await userEvent.type(screen.getByLabelText('Search'), 'pizza')
    await screen.findByText(/No items match/)
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(await screen.findByText('4 items found')).toBeInTheDocument()
    expect(screen.getByLabelText('Search')).toHaveValue('')
  })

  it('filters by category (choices come from the data)', async () => {
    renderMenu()
    await screen.findAllByRole('article')
    const select = screen.getByLabelText('Category')
    expect(within(select).getAllByRole('option').map((o) => o.textContent)).toEqual(['All', 'Cakes', 'Brownies', 'Cupcakes'])
    await userEvent.selectOptions(select, 'Brownies')
    expect(names()).toEqual(['Fudge Brownie'])
  })

  it('"Eggless only" hides items without an eggless option', async () => {
    renderMenu()
    await screen.findAllByRole('article')
    await userEvent.click(screen.getByLabelText('Eggless only'))
    expect(names()).not.toContain('Fudge Brownie')
    expect(screen.getByText('3 items found')).toBeInTheDocument()
  })

  it('sorts by price, and remembers the choice in localStorage', async () => {
    renderMenu()
    await screen.findAllByRole('article')
    await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'price-low')
    expect(names()).toEqual(['Fudge Brownie', 'Classic Cupcakes', 'Strawberry Vanilla Cake', 'Chocolate Truffle Cake'])
    await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'price-high')
    expect(names()[0]).toBe('Chocolate Truffle Cake')
    expect(JSON.parse(localStorage.getItem('cot_sort'))).toBe('price-high')
  })

  it('sorts by name', async () => {
    renderMenu()
    await screen.findAllByRole('article')
    await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'name')
    expect(names()[0]).toBe('Chocolate Truffle Cake')
    expect(names()[3]).toBe('Strawberry Vanilla Cake')
  })

  it('shows an error with a Retry button when the server is down, and recovers', async () => {
    global.fetch = jest.fn()
      .mockImplementationOnce(() => Promise.reject(new TypeError('Failed to fetch')))
      .mockImplementation(() => ok(products))
    renderMenu()
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server')
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findAllByRole('article')).toHaveLength(4)
  })
})
