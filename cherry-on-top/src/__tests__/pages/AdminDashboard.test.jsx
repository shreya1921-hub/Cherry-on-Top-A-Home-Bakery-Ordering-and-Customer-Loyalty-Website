import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AdminDashboard from '../../pages/admin/AdminDashboard.jsx'

const orders = [
  { id: 1, customerName: 'Riya Sharma', total: 1200, status: 'completed', advanceConfirmed: true, createdAt: '2026-10-01T10:00:00Z' },
  { id: 2, customerName: 'Aman Verma', total: 650, status: 'awaiting_advance', advanceConfirmed: false, createdAt: '2026-10-05T10:00:00Z' },
  { id: 3, customerName: 'Priya Singh', total: 1500, status: 'preparing', advanceConfirmed: true, createdAt: '2026-10-03T10:00:00Z' },
  { id: 4, customerName: 'Meena Gupta', total: 360, status: 'completed', advanceConfirmed: true, createdAt: '2026-10-02T10:00:00Z' },
]
const data = {
  '/users?role=customer': [{ id: 2 }, { id: 3 }, { id: 4 }],
  '/orders': orders,
  '/feedback': [{ id: 1, status: 'pending' }, { id: 2, status: 'approved' }, { id: 3, status: 'pending' }],
}
const mockServer = () => {
  global.fetch = jest.fn((url) => {
    const path = Object.keys(data).find((k) => url.endsWith(k))
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(data[path]) })
  })
}
const valueOf = (label) => screen.getByText(label).previousElementSibling.textContent

describe('Admin dashboard (integration of the dashboard components)', () => {
  it('shows a loading message first', () => {
    mockServer()
    render(<AdminDashboard />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('shows the summary cards with numbers worked out from the data', async () => {
    mockServer()
    render(<AdminDashboard />)
    await screen.findByText('Registered customers')
    expect(valueOf('Registered customers')).toBe('3')
    expect(valueOf('Total orders')).toBe('4')
    expect(valueOf('Advance to verify')).toBe('1')
    expect(valueOf('Feedback to review')).toBe('2')
    expect(valueOf('Completed sales')).toBe('₹1,560')
  })

  it('shows the orders-by-status and recent orders sections', async () => {
    mockServer()
    render(<AdminDashboard />)
    expect(await screen.findByRole('heading', { name: 'Orders by status' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Recent orders' })).toBeInTheDocument()
    expect(screen.getByText('Aman Verma')).toBeInTheDocument() // newest order
  })

  it('shows an error with Retry when the server is down, then recovers', async () => {
    global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')))
    render(<AdminDashboard />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot reach the server')
    mockServer()
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Registered customers')).toBeInTheDocument()
  })
})
