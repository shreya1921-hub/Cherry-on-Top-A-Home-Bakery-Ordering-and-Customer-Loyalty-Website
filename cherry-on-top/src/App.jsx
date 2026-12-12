import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { Loader } from './components/StatusMessage.jsx'
import Home from './pages/Home.jsx'
import Menu from './pages/Menu.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import NotFound from './pages/NotFound.jsx'

// Code splitting: these pages are downloaded only when someone opens them
const Cart = lazy(() => import('./pages/Cart.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))
const Gallery = lazy(() => import('./pages/Gallery.jsx'))
const Reviews = lazy(() => import('./pages/Reviews.jsx'))
const Inspiration = lazy(() => import('./pages/Inspiration.jsx'))
const Coverage = lazy(() => import('./pages/Coverage.jsx'))
const Account = lazy(() => import('./pages/account/Account.jsx'))
const Profile = lazy(() => import('./pages/account/Profile.jsx'))
const Orders = lazy(() => import('./pages/account/Orders.jsx'))
const Rewards = lazy(() => import('./pages/account/Rewards.jsx'))
const Notes = lazy(() => import('./pages/account/Notes.jsx'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'))
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers.jsx'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders.jsx'))
const AdminAddOrder = lazy(() => import('./pages/admin/AdminAddOrder.jsx'))
const AdminFeedback = lazy(() => import('./pages/admin/AdminFeedback.jsx'))
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts.jsx'))
const Performance = lazy(() => import('./pages/Performance.jsx'))
const AdminStock = lazy(() => import('./pages/admin/AdminStock.jsx'))

export default function App() {
  return (
    <Suspense fallback={<Loader text="Loading..." />}>
    <Routes>
      {/* Customer interface */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="menu/:id" element={<ProductDetail />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="baker-login" element={<Login baker />} />
        <Route path="signup" element={<Signup />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="inspiration" element={<Inspiration />} />
        <Route path="coverage" element={<Coverage />} />
        <Route path="performance" element={<Performance />} />
        <Route path="cart" element={<Cart />} />

        {/* Protected + nested routes (customers only) */}
        <Route element={<ProtectedRoute role="customer" />}>
          <Route path="checkout" element={<Checkout />} />
          <Route path="account" element={<Account />}>
            <Route index element={<Profile />} />
            <Route path="orders" element={<Orders />} />
            <Route path="rewards" element={<Rewards />} />
            <Route path="notes" element={<Notes />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Baker / admin interface: separate layout, admin only */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="add-order" element={<AdminAddOrder />} />
          <Route path="feedback" element={<AdminFeedback />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="stock" element={<AdminStock />} />
        </Route>
      </Route>
    </Routes>
    </Suspense>
  )
}
