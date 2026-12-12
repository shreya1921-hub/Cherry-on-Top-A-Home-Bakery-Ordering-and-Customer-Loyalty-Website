import { formatINR, countByStatus, completedSales, advanceToVerify, recentOrders } from '../../utils/orderStats.js'

const orders = [
  { id: 1, status: 'completed', total: 1200, advanceConfirmed: true, createdAt: '2026-10-01T10:00:00Z' },
  { id: 2, status: 'completed', total: 800, advanceConfirmed: true, createdAt: '2026-10-03T10:00:00Z' },
  { id: 3, status: 'preparing', total: 500, advanceConfirmed: true, createdAt: '2026-10-05T10:00:00Z' },
  { id: 4, status: 'awaiting_advance', total: 650, advanceConfirmed: false, createdAt: '2026-10-07T10:00:00Z' },
]

describe('dashboard numbers', () => {
  it('formats rupees the Indian way', () => {
    expect(formatINR(1200)).toBe('₹1,200')
    expect(formatINR(150000)).toBe('₹1,50,000')
    expect(formatINR(0)).toBe('₹0')
  })
  it('counts orders per status', () => {
    expect(countByStatus(orders)).toEqual({ completed: 2, preparing: 1, awaiting_advance: 1 })
    expect(countByStatus([])).toEqual({})
  })
  it('adds up completed sales only', () => {
    expect(completedSales(orders)).toBe(2000)
  })
  it('counts advances waiting to be verified', () => {
    expect(advanceToVerify(orders)).toBe(1)
  })
  it('returns the newest orders first and respects the limit', () => {
    expect(recentOrders(orders, 2).map((o) => o.id)).toEqual([4, 3])
    expect(recentOrders(orders).map((o) => o.id)).toEqual([4, 3, 2, 1])
  })
  it('does not change the original list', () => {
    const copy = [...orders]
    recentOrders(orders, 1)
    expect(orders).toEqual(copy)
  })
})
