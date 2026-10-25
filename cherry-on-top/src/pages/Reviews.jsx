import { useState, useMemo } from 'react'
import useReviews from '../hooks/useReviews.js'
import ReviewCard from '../components/ReviewCard.jsx'
import Modal from '../components/Modal.jsx'
import Stars from '../components/Stars.jsx'
import { Loader, ErrorBox } from '../components/StatusMessage.jsx'

const PER_PAGE = 6
const tabs = [['all', 'All'], ['verified', 'Verified orders'], ['sample', 'Sample reviews']]

export default function Reviews() {
  const { reviews, loading, error, retry } = useReviews()
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(1)
  const [photo, setPhoto] = useState(null)

  const average = useMemo(
    () => (reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0),
    [reviews],
  )
  const filtered = useMemo(
    () => reviews.filter((r) => tab === 'all' || (tab === 'verified' ? r.verified : !r.verified)),
    [reviews, tab],
  )
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const changeTab = (t) => { setTab(t); setPage(1) }

  return (
    <section className="section container">
      <h1 className="section-title">Customer Reviews</h1>
      <p className="center"><strong className="big-rating">{average.toFixed(1)}</strong> <Stars value={Math.round(average)} /> · {reviews.length} reviews</p>

      <div className="tabs" role="tablist" aria-label="Review type">
        {tabs.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'active' : ''} onClick={() => changeTab(key)}>{label}</button>
        ))}
      </div>

      {loading && <Loader />}
      {error && <ErrorBox message={error} onRetry={retry} />}
      {shown.length > 0 && <div className="grid reviews-grid">{shown.map((r) => <ReviewCard key={r.id} review={r} onPhoto={setPhoto} />)}</div>}
      {!loading && filtered.length === 0 && <p className="status">No verified reviews yet. They appear here after customers share feedback on completed orders.</p>}

      {pages > 1 && (
        <div className="pager">
          <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>← Previous</button>
          <span>Page {page} of {pages}</span>
          <button className="btn btn-outline btn-sm" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>Next →</button>
        </div>
      )}

      <Modal open={Boolean(photo)} onClose={() => setPhoto(null)} title="Customer photo" wide>
        {photo && <img className="full-photo" src={photo} alt="Customer's cake" />}
      </Modal>
    </section>
  )
}
