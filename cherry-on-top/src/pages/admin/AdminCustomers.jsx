import { useMemo } from 'react'
import useFetch from '../../hooks/useFetch.js'
import Stars from '../../components/Stars.jsx'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import { STATUS } from '../../utils/orderStatus.js'
import { countedOrders, progressInCycle, GIFT_EVERY } from '../../utils/loyalty.js'

// Every customer in one place: account details, orders, feedback and lucky draw results.
// Customers who only ordered directly (no account yet) are listed too.
export default function AdminCustomers() {
  const users = useFetch('/users?role=customer')
  const orders = useFetch('/orders?_sort=createdAt&_order=desc')
  const feedback = useFetch('/feedback')
  const spins = useFetch('/spins')
  const all = [users, orders, feedback, spins]

  const customers = useMemo(() => {
    if (!all.every((r) => r.data)) return []
    const map = new Map()
    users.data.forEach((u) => map.set(u.mobile, { mobile: u.mobile, name: u.name, email: u.email, joined: u.createdAt, hasAccount: true }))
    orders.data.forEach((o) => {
      if (!map.has(o.customerMobile)) map.set(o.customerMobile, { mobile: o.customerMobile, name: o.customerName, hasAccount: false })
    })
    return [...map.values()].map((c) => ({
      ...c,
      orders: orders.data.filter((o) => o.customerMobile === c.mobile),
      feedback: feedback.data.filter((f) => f.customerMobile === c.mobile),
      spins: spins.data.filter((s) => s.customerMobile === c.mobile),
    }))
  }, [users.data, orders.data, feedback.data, spins.data]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <h1>Customers</h1>
      {all.some((r) => r.loading) && <Loader />}
      {all.find((r) => r.error) && <ErrorBox message={all.find((r) => r.error).error} onRetry={() => all.forEach((r) => r.retry())} />}
      {all.every((r) => r.data) && (customers.length ? (
        <ul className="plain admin-orders">
          {customers.map((c) => (
            <li key={c.mobile} className="card pad">
              <details>
                <summary>
                  <strong>{c.name}</strong> · {c.mobile}
                  <span className="tag"> {c.hasAccount ? 'Has account' : 'Direct order, no account yet'}</span>
                </summary>
                <p className="small">
                  {c.email && <>{c.email} · </>}{c.joined && <>Joined {new Date(c.joined).toLocaleDateString()} · </>}
                  <strong>{progressInCycle(c.orders)}/{GIFT_EVERY}</strong> in this round, {countedOrders(c.orders)} orders counted
                </p>

                <h3>Orders ({c.orders.length})</h3>
                {c.orders.length ? (
                  <ul className="plain">
                    {c.orders.map((o) => (
                      <li key={o.id}>#{o.id} · {STATUS[o.status]} · ₹{o.total} · {o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}{o.gift && ` · 🎁 ${o.gift}`}</li>
                    ))}
                  </ul>
                ) : <p className="small muted">No orders yet.</p>}

                <h3>Feedback ({c.feedback.length})</h3>
                {c.feedback.length ? (
                  <ul className="plain">
                    {c.feedback.map((f) => <li key={f.id}><Stars value={f.rating} /> {f.status} · order #{f.orderId} · {f.comment}</li>)}
                  </ul>
                ) : <p className="small muted">No feedback yet.</p>}

                <h3>Lucky draw ({c.spins.length})</h3>
                {c.spins.length ? (
                  <ul className="plain">
                    {c.spins.map((s) => <li key={s.id}>🎁 <strong>{s.prize}</strong> · {s.used ? `added to order #${s.orderId}` : 'waiting for the next order'}</li>)}
                  </ul>
                ) : <p className="small muted">No spins yet.</p>}
              </details>
            </li>
          ))}
        </ul>
      ) : <p>No customers yet.</p>)}
    </>
  )
}
