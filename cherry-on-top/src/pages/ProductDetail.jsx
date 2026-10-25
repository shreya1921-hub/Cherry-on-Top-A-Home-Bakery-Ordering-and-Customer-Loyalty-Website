import { useState, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import useFetch from '../hooks/useFetch.js'
import QuantityCounter from '../components/QuantityCounter.jsx'
import ProductImage from '../components/ProductImage.jsx'
import { Loader, ErrorBox } from '../components/StatusMessage.jsx'
import { useCartStore } from '../store/cartStore.js'
import { useToastStore } from '../store/toastStore.js'

export default function ProductDetail() {
  const { id } = useParams() // dynamic route: /menu/:id
  const { data: product, loading, error, retry } = useFetch(`/products/${id}`)
  const addItem = useCartStore((s) => s.addItem)
  const showToast = useToastStore((s) => s.show)

  const [sizeIndex, setSizeIndex] = useState(0)
  const [flavour, setFlavour] = useState('')
  const [message, setMessage] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const total = useMemo(
    () => (product ? product.sizes[sizeIndex].price * qty : 0),
    [product, sizeIndex, qty],
  )

  if (loading) return <section className="section container"><Loader /></section>
  if (error) {
    return (
      <section className="section container">
        <ErrorBox message={error === 'Not found' ? 'This item does not exist.' : error} onRetry={error === 'Not found' ? undefined : retry} />
        <p className="center"><Link to="/menu">← Back to menu</Link></p>
      </section>
    )
  }

  const chosenFlavour = flavour || product.flavours[0] // first flavour is the default

  const handleAdd = () => {
    const size = product.sizes[sizeIndex]
    addItem({
      productId: product.id,
      name: product.name,
      category: product.category,
      image: product.image ?? null,
      size: size.label,
      price: size.price,
      flavour: chosenFlavour,
      message: message.trim(),
      qty,
    })
    setAdded(true)
    showToast(`${product.name} added to cart ✓`)
  }

  return (
    <section className="section container detail">
      <p><Link to="/menu">← Back to menu</Link></p>
      <div className="detail-grid">
        <div className="thumb big-thumb"><ProductImage product={product} /></div>
        <div>
          <p className="tag">{product.category}{product.eggless && ' · Eggless available'}</p>
          <h1>{product.name}</h1>
          <p>{product.description}</p>

          <div className="field">
            <label htmlFor="size">Size</label>
            <select id="size" value={sizeIndex} onChange={(e) => setSizeIndex(Number(e.target.value))}>
              {product.sizes.map((s, i) => <option key={s.label} value={i}>{s.label} - ₹{s.price}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="flavour">Flavour</label>
            <select id="flavour" value={chosenFlavour} onChange={(e) => setFlavour(e.target.value)}>
              {product.flavours.map((f) => <option key={f}>{f}</option>)}
            </select>
          </div>

          <div className="field">
            <label htmlFor="message">Message on cake (optional)</label>
            <input id="message" maxLength={40} placeholder="e.g. Happy Birthday Riya" value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>

          <div className="field">
            <span className="label">Quantity</span>
            <QuantityCounter onChange={setQty} />
          </div>

          <p className="total">Total: <strong>₹{total}</strong></p>
          <div className="actions">
            <button className="btn" onClick={handleAdd}>Add to cart</button>
            {added && <Link to="/cart" className="btn btn-outline">Go to cart</Link>}
          </div>
        </div>
      </div>
    </section>
  )
}
