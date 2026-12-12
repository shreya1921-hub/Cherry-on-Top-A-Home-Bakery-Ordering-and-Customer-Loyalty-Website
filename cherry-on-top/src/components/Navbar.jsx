import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { CONFIG } from '../config.js'
import Logo from './Logo.jsx'
import { useCartStore, cartCount } from '../store/cartStore.js'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/menu', label: 'Menu' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/reviews', label: 'Reviews' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  // the menu remembers WHICH page it was opened on, so it closes automatically after navigating
  const [openAt, setOpenAt] = useState(null)
  const { user, admin, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const count = useCartStore((s) => cartCount(s.items))
  const open = openAt === location.pathname

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand" aria-label={`${CONFIG.name} home`}>
          <Logo size={44} />
          <span>{CONFIG.name}</span>
        </Link>

        <button className="menu-btn" aria-label="Toggle menu" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpenAt(open ? null : location.pathname)}>
          {open ? '✕' : '☰'}
        </button>

        <nav id="main-nav" className={`nav-links ${open ? 'open' : ''}`} aria-label="Main">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end}>{l.label}</NavLink>)}
          <NavLink to="/cart">Cart{count > 0 && <span className="badge">{count}</span>}</NavLink>
          {admin && <NavLink to="/admin">Baker dashboard</NavLink>}
          {user ? (
            <>
              <NavLink to="/account">My Account</NavLink>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <Link to="/signup" className="btn btn-sm">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
