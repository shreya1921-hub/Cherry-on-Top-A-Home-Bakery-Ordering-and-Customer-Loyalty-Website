import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Guards pages. role="admin" checks the baker login, otherwise the customer login.
export default function ProtectedRoute({ role }) {
  const { user, admin } = useAuth()
  const location = useLocation()
  const who = role === 'admin' ? admin : user

  if (!who) {
    return <Navigate to={role === 'admin' ? '/baker-login' : '/login'} replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
