import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

// Nested routes: tabs on top, the selected tab renders inside <Outlet />
export default function Account() {
  const { user } = useAuth()
  return (
    <section className="section container">
      <h1 className="section-title">Hello, {user.name.split(' ')[0]} 👋</h1>
      <nav className="tabs" aria-label="Account sections">
        <NavLink to="/account" end>Profile</NavLink>
        <NavLink to="/account/orders">Orders</NavLink>
        <NavLink to="/account/rewards">Rewards</NavLink>
        <NavLink to="/account/notes">Notes</NavLink>
      </nav>
      <div className="card pad"><Outlet /></div>
    </section>
  )
}
