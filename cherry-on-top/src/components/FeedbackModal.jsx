import { useState } from 'react'
import Modal from './Modal.jsx'
import { api, errorMessage } from '../api.js'
import { compressImage } from '../utils/image.js'

// Customer feedback for a COMPLETED order. Rating + comment are required, photos optional.
export default function FeedbackModal({ order, customer, onClose, onSubmitted }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const addPhotos = async (e) => {
    setError('')
    try {
      const picked = Array.from(e.target.files).slice(0, 3 - photos.length)
      const done = await Promise.all(picked.map((f) => compressImage(f, 800, 0.7)))
      setPhotos((p) => [...p, ...done].slice(0, 3))
    } catch (err) {
      setError(err.message)
    }
    e.target.value = ''
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!rating) return setError('Please choose a star rating.')
    if (comment.trim().length < 10) return setError('Please write at least a short sentence (10 characters).')
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/feedback', {
        orderId: order.id, customerMobile: customer.mobile, customerName: customer.name,
        rating, comment: comment.trim(), photos, status: 'pending', createdAt: new Date().toISOString(),
      })
      await api.patch(`/orders/${order.id}`, { feedbackGiven: true, feedbackId: data.id })
      onSubmitted()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`Feedback for order #${order.id}`}>
      <form onSubmit={submit} noValidate>
        <div className="field">
          <span className="label">Your rating</span>
          <div className="star-input" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
                className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}>★</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label htmlFor="fb-comment">How was your order?</label>
          <textarea id="fb-comment" rows="4" value={comment} onChange={(e) => setComment(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="fb-photos">Photos (optional, up to 3)</label>
          <input id="fb-photos" type="file" accept="image/*" multiple onChange={addPhotos} disabled={photos.length >= 3} />
          <div className="review-photos">
            {photos.map((p, i) => (
              <button key={i} type="button" className="photo-btn" onClick={() => setPhotos((all) => all.filter((_, j) => j !== i))} aria-label="Remove photo">
                <img src={p} alt={`Selected ${i + 1}`} />
              </button>
            ))}
          </div>
          {photos.length > 0 && <small className="muted">Tap a photo to remove it.</small>}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Sending...' : 'Submit feedback'}</button>
      </form>
    </Modal>
  )
}
