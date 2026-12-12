import { render, screen, within } from '@testing-library/react'
import StatCard from '../../components/dashboard/StatCard.jsx'
import StatusPill from '../../components/dashboard/StatusPill.jsx'
import OrderRow from '../../components/dashboard/OrderRow.jsx'
import RecentOrders from '../../components/dashboard/RecentOrders.jsx'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown.jsx'

const orders = [
  { id: 1, customerName: 'Riya Sharma', total: 1200, status: 'completed', createdAt: '2026-10-01T10:00:00Z' },
  { id: 2, customerName: 'Aman Verma', total: 650, status: 'awaiting_advance', createdAt: '2026-10-05T10:00:00Z' },
  { id: 3, customerName: 'Priya Singh', total: 1500, status: 'preparing', createdAt: '2026-10-03T10:00:00Z' },
  { id: 4, customerName: 'Meena Gupta', total: 360, status: 'completed', createdAt: '2026-10-02T10:00:00Z' },
]

describe('StatCard', () => {
  it('shows the number and its label', () => {
    render(<StatCard label="Total orders" value={12} />)
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.getByText('Total orders')).toBeInTheDocument()
  })
  it('can show text values such as money', () => {
    render(<StatCard label="Completed sales" value="₹1,560" />)
    expect(screen.getByText('₹1,560')).toBeInTheDocument()
  })
})

describe('StatusPill', () => {
  it('shows a readable name for each status', () => {
    render(<StatusPill status="awaiting_advance" />)
    expect(screen.getByText('Waiting for advance confirmation')).toHaveClass('pill', 'awaiting_advance')
  })
  it('falls back to the raw status if it is unknown', () => {
    render(<StatusPill status="mystery" />)
    expect(screen.getByText('mystery')).toBeInTheDocument()
  })
})

describe('OrderRow', () => {
  it('shows the order number, customer, amount and status', () => {
    render(<ul><OrderRow order={orders[0]} /></ul>)
    const row = screen.getByRole('listitem')
    expect(within(row).getByText('#1')).toBeInTheDocument()
    expect(within(row).getByText('Riya Sharma')).toBeInTheDocument()
    expect(within(row).getByText('₹1,200')).toBeInTheDocument()
    expect(within(row).getByText('Completed')).toBeInTheDocument()
  })
})

describe('RecentOrders', () => {
  it('lists the newest orders first', () => {
    render(<RecentOrders orders={orders} />)
    const names = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(names[0]).toContain('Aman Verma') // 5 Oct is the newest
    expect(names[3]).toContain('Riya Sharma') // 1 Oct is the oldest
  })
  it('respects the limit', () => {
    render(<RecentOrders orders={orders} limit={2} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
  it('says so when there are no orders', () => {
    render(<RecentOrders orders={[]} />)
    expect(screen.getByText('No orders yet.')).toBeInTheDocument()
  })
})

describe('StatusBreakdown', () => {
  it('shows how many orders are in each status', () => {
    render(<StatusBreakdown orders={orders} />)
    const rowOf = (label) => screen.getByText(label).closest('li')
    expect(within(rowOf('Completed')).getByText('2')).toBeInTheDocument()
    expect(within(rowOf('Preparing')).getByText('1')).toBeInTheDocument()
    expect(within(rowOf('Cancelled')).getByText('0')).toBeInTheDocument()
  })
  it('works with no orders at all', () => {
    render(<StatusBreakdown orders={[]} />)
    expect(screen.getAllByText('0').length).toBeGreaterThan(0)
  })
})
