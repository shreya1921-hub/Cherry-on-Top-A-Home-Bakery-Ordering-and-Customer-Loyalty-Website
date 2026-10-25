import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import Menu from './pages/Menu.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import NotFound from './pages/NotFound.jsx'
import Account from './pages/account/Account.jsx'
import Profile from './pages/account/Profile.jsx'
import Orders from './pages/account/Orders.jsx'
import Rewards from './pages/account/Rewards.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminCustomers from './pages/admin/AdminCustomers.jsx'
import AdminOrders from './pages/admin/AdminOrders.jsx'
import AdminAddOrder from './pages/admin/AdminAddOrder.jsx'
import AdminFeedback from './pages/admin/AdminFeedback.jsx'
import AdminProducts from './pages/admin/AdminProducts.jsx'
import Gallery from './pages/Gallery.jsx'
import Reviews from './pages/Reviews.jsx'
import Inspiration from './pages/Inspiration.jsx'
import Coverage from './pages/Coverage.jsx'
import Notes from './pages/account/Notes.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'

export default function App() {
  return (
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
        </Route>
      </Route>
    </Routes>
  )
}
