import { memo } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from './ProductImage.jsx'

// Reusable product card. React.memo: it re-renders only when its product changes,
// so typing in the search box does not redraw cards that stay on screen.
function ProductCard({ product }) {
  const { id, name, category, eggless, sizes } = product
  const from = Math.min(...sizes.map((s) => s.price))

  return (
    <article className="card product-card">
      <Link to={`/menu/${id}`} className="thumb" aria-label={`View ${name}`}>
        <ProductImage product={product} />
      </Link>
      <div className="card-body">
        <p className="tag">{category}{eggless && ' · Eggless available'}</p>
        <h3><Link to={`/menu/${id}`}>{name}</Link></h3>
        <p className="price">From ₹{from}</p>
      </div>
    </article>
  )
}

export default memo(ProductCard)
