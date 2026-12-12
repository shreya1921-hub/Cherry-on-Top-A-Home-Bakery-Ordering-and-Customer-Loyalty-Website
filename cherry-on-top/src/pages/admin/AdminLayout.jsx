import { Suspense } from 'react'
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { CONFIG } from '../../config.js'
import ErrorBoundary from '../../components/ErrorBoundary.jsx'
import { Loader } from '../../components/StatusMessage.jsx'

// A completely separate interface for the baker: sidebar layout, no customer navbar
export default function AdminLayout() {
  const { admin, logoutAdmin } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const handleLogout = () => {
    logoutAdmin()
    navigate('/baker-login')
  }

  return (
    <div className="admin">
      <aside className="admin-side">
        <p className="script">{CONFIG.name}</p>
        <p className="muted small">Baker dashboard</p>
        <nav aria-label="Admin">
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/orders">Orders</NavLink>
          <NavLink to="/admin/add-order">Add order</NavLink>
          <NavLink to="/admin/feedback">Feedback</NavLink>
          <NavLink to="/admin/products">Products</NavLink>
          <NavLink to="/admin/customers">Customers</NavLink>
          <NavLink to="/admin/stock">Stock verification</NavLink>
          <Link to="/">View website</Link>
        </nav>
        <p className="small">{admin.name}</p>
        <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
      </aside>
      <div className="admin-main">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<Loader text="Loading page..." />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  )
}
