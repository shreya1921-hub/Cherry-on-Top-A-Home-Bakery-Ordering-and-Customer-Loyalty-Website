import { memo } from 'react'
import Stars from './Stars.jsx'

// One review. "verified" = real feedback from a completed order (approved by the baker).
function ReviewCard({ review, onPhoto }) {
  const { name, rating, text, source, verified, photos = [] } = review
  return (
    <article className="card review">
      <div className="row">
        <strong>{name}</strong>
        <Stars value={rating} />
      </div>
      <p>{text}</p>
      {photos.length > 0 && (
        <div className="review-photos">
          {photos.map((p, i) => (
            <button key={i} type="button" className="photo-btn" onClick={() => onPhoto?.(p)} aria-label="View photo">
              <img src={p} alt="Customer's cake" />
            </button>
          ))}
        </div>
      )}
      <p className="tag">{verified ? 'Verified order ✓' : `Sample · ${source}`}</p>
    </article>
  )
}

export default memo(ReviewCard)
