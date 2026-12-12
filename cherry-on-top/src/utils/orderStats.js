// Pure functions that turn a list of orders into dashboard numbers (easy to unit-test)
export const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`

export const countByStatus = (orders) =>
  orders.reduce((acc, o) => ({ ...acc, [o.status]: (acc[o.status] ?? 0) + 1 }), {})

// Money from completed orders only
export const completedSales = (orders) =>
  orders.filter((o) => o.status === 'completed').reduce((sum, o) => sum + o.total, 0)

export const advanceToVerify = (orders) =>
  orders.filter((o) => !o.advanceConfirmed && o.status === 'awaiting_advance').length

export const recentOrders = (orders, limit = 5) =>
  [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, limit)
