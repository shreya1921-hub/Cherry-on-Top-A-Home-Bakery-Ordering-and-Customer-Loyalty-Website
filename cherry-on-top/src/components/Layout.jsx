import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import Toaster from './Toaster.jsx'

// Shared layout: every customer page gets the navbar + footer (nested routes via <Outlet />)
export default function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </>
  )
}
