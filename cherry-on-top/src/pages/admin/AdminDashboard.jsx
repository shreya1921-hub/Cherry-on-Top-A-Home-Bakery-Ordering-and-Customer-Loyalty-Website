import useFetch from '../../hooks/useFetch.js'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import StatCard from '../../components/dashboard/StatCard.jsx'
import RecentOrders from '../../components/dashboard/RecentOrders.jsx'
import StatusBreakdown from '../../components/dashboard/StatusBreakdown.jsx'
import { advanceToVerify, completedSales, formatINR } from '../../utils/orderStats.js'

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
        <>
          <div className="stats">
            <StatCard label="Registered customers" value={customers.data.length} />
            <StatCard label="Total orders" value={orders.data.length} />
            <StatCard label="Advance to verify" value={advanceToVerify(orders.data)} />
            <StatCard label="Feedback to review" value={feedback.data.filter((f) => f.status === 'pending').length} />
            <StatCard label="Completed sales" value={formatINR(completedSales(orders.data))} />
          </div>
          <div className="two-col dash-grid">
            <StatusBreakdown orders={orders.data} />
            <RecentOrders orders={orders.data} />
          </div>
        </>
      )}
    </>
  )
}
