import { Link } from 'react-router-dom'
import { useCartStore, cartTotal } from '../store/cartStore.js'
import ProductImage from '../components/ProductImage.jsx'
import QuantityCounter from '../components/QuantityCounter.jsx'
import { CONFIG } from '../config.js'

export default function Cart() {
  const items = useCartStore((s) => s.items)
  const setQty = useCartStore((s) => s.setQty)
  const removeItem = useCartStore((s) => s.removeItem)
  const total = cartTotal(items)

  if (!items.length) {
    return (
      <section className="section container center">
        <h1>Your cart is empty</h1>
        <p>Add a cake you like and it will show up here.</p>
        <Link to="/menu" className="btn">Browse the menu</Link>
      </section>
    )
  }

  return (
    <section className="section container">
      <h1 className="section-title">Your cart</h1>
      <div className="cart-grid">
        <ul className="cart-list">
          {items.map((item) => (
            <li key={item.key} className="card cart-item">
              <div className="thumb mini"><ProductImage product={item} /></div>
              <div className="cart-info">
                <h2>{item.name}</h2>
                <p className="muted small">{item.size} · {item.flavour}{item.message && ` · "${item.message}"`}{item.decorations?.length ? ` · Decorations: ${item.decorations.map(d=>d.name).join(', ')}` : ''}</p>
                <p className="price">₹{item.price} each {item.basePrice != null && <span className="muted small">(base ₹{item.basePrice} + add-ons)</span>}</p>{item.referenceImage && <img className="cart-reference" src={item.referenceImage} alt="Customer cake reference" />}
                {/* key resets the counter when quantity changes from elsewhere */}
                <QuantityCounter key={`${item.key}-${item.qty}`} initial={item.qty} onChange={(q) => setQty(item.key, q)} />
              </div>
              <div className="cart-side">
                <strong>₹{item.price * item.qty}</strong>
                <button className="link-btn" onClick={() => removeItem(item.key)} aria-label={`Remove ${item.name}`}>Remove</button>
              </div>
            </li>
          ))}
        </ul>

        <aside className="card pad summary">
          <h2>Summary</h2>
          <p className="row"><span>Total</span><strong>₹{total}</strong></p>
          <p className="row"><span>Advance to pay ({CONFIG.advancePercent}%)</span><strong>₹{Math.ceil((total * CONFIG.advancePercent) / 100)}</strong></p>
          <p className="muted small">Your order starts preparing after the advance is confirmed. The rest is paid at pickup/delivery.</p>
          <Link to="/checkout" className="btn full">Proceed to checkout</Link>
          <Link to="/menu" className="center block">Add more items</Link>
        </aside>
      </div>
    </section>
  )
}
