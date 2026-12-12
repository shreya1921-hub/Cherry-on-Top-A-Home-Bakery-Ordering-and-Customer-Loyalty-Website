import { Link } from 'react-router-dom'
import useFetch from '../hooks/useFetch.js'
import ProductCard from '../components/ProductCard.jsx'
import { Loader, ErrorBox } from '../components/StatusMessage.jsx'
import { CONFIG } from '../config.js'
import ReviewCard from '../components/ReviewCard.jsx'
import useReviews from '../hooks/useReviews.js'

const steps = [
  { icon: '🎂', title: 'Choose your cake', text: 'Pick a flavour, size and add your message.' },
  { icon: '💗', title: 'Pay 50% advance', text: 'Your order is confirmed once the advance is paid.' },
  { icon: '👩‍🍳', title: 'Freshly baked', text: 'We start preparing only after confirmation.' },
  { icon: '🛍️', title: 'Pickup or delivery', text: 'Collect from our kitchen or get it delivered.' },
]

export default function Home() {
  const { data: featured, loading, error, retry } = useFetch('/products?_limit=4')
  const { reviews } = useReviews()

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="script big">{CONFIG.tagline}</p>
            <h1>Freshly baked cakes, made just for you</h1>
            <p>Every cake from {CONFIG.name} is prepared fresh in our home kitchen, only after you order.</p>
            <div className="actions">
              <Link to="/menu" className="btn">Explore the menu</Link>
              <Link to="/signup" className="btn btn-outline">Create account</Link>
            </div>
          </div>
          <div className="hero-photo-wrap"><img src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1100&q=85" alt="Beautifully decorated celebration cake" /></div>
        </div>
      </section>

      <section className="section container">
        <h2 className="section-title">Our favourites</h2>
        {loading && <Loader />}
        {error && <ErrorBox message={error} onRetry={retry} />}
        {featured && (
          <div className="grid">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
        <p className="center"><Link to="/menu">See all flavours →</Link></p>
      </section>

      <section className="section alt">
        <div className="container">
          <h2 className="section-title">How ordering works</h2>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.title} className="card step">
                <span className="step-icon" aria-hidden="true">{s.icon}</span>
                <h3>{i + 1}. {s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="notice">
            Please book at least <strong>{CONFIG.minNoticeDays} days in advance</strong>, because everything is made fresh.
            Need it urgently? <Link to="/contact">Contact us</Link> first.
          </p>
        </div>
      </section>

      <section className="section container">
        <div className="reward">
          <h2 className="script big">Every 5th order is a treat</h2>
          <p>Create an account, share your feedback after each order, and unlock a lucky draw gift with your 5th order.</p>
          <Link to="/signup" className="btn">Join now</Link>
        </div>
      </section>
    
      <section className="section alt">
        <div className="container">
          <h2 className="section-title">What customers say</h2>
          <div className="grid reviews-grid">
            {reviews.slice(0, 3).map((r) => <ReviewCard key={r.id} review={r} />)}
          </div>
          <p className="center"><Link to="/reviews">See all reviews →</Link></p>
        </div>
      </section>
    </>
  )
}
