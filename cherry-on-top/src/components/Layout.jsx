import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import Toaster from './Toaster.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import { Loader } from './StatusMessage.jsx'

// Shared layout: every customer page gets the navbar + footer (nested routes via <Outlet />)
export default function Layout() {
  const { pathname } = useLocation()
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main id="main">
        {/* key resets the error screen when the user opens another page */}
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<Loader text="Loading page..." />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
      <Toaster />
    </>
  )
}
