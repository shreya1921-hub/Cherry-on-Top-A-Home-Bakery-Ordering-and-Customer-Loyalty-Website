import useFetch from '../../hooks/useFetch.js'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'

export default function AdminDashboard() {
  const customers = useFetch('/users?role=customer')
  const orders = useFetch('/orders')
  const feedback = useFetch('/feedback')

  const all = [customers, orders, feedback]
  const loading = all.some((r) => r.loading)
  const error = all.find((r) => r.error)?.error
  const ready = all.every((r) => r.data)

  return (
    <>
      <h1>Dashboard</h1>
      {loading && <Loader />}
      {error && <ErrorBox message={error} onRetry={() => all.forEach((r) => r.retry())} />}
      {ready && (
        <div className="stats">
          <div className="card stat"><strong>{customers.data.length}</strong><span>Registered customers</span></div>
          <div className="card stat"><strong>{orders.data.length}</strong><span>Total orders</span></div>
          <div className="card stat"><strong>{orders.data.filter((o) => !o.advanceConfirmed && o.status === 'awaiting_advance').length}</strong><span>Advance to verify</span></div>
          <div className="card stat"><strong>{feedback.data.filter((f) => f.status === 'pending').length}</strong><span>Feedback to review</span></div>
        </div>
      )}
    </>
  )
}
