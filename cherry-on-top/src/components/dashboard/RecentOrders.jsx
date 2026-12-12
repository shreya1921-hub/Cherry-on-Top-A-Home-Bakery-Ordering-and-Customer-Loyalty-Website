import { useMemo } from 'react'
import OrderRow from './OrderRow.jsx'
import { recentOrders } from '../../utils/orderStats.js'

export default function RecentOrders({ orders, limit = 5 }) {
  const latest = useMemo(() => recentOrders(orders, limit), [orders, limit])
  return (
    <section aria-labelledby="recent-title">
      <h2 id="recent-title">Recent orders</h2>
      {latest.length ? (
        <ul className="plain card pad">{latest.map((o) => <OrderRow key={o.id} order={o} />)}</ul>
      ) : (
        <p>No orders yet.</p>
      )}
    </section>
  )
}
