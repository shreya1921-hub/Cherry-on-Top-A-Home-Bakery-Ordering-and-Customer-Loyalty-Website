import { useState } from 'react'
import useFetch from '../../hooks/useFetch.js'
import Modal from '../../components/Modal.jsx'
import Stars from '../../components/Stars.jsx'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import { api, errorMessage } from '../../api.js'
import { useToastStore } from '../../store/toastStore.js'

const tabs = [['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']]

export default function AdminFeedback() {
  const { data, loading, error, retry } = useFetch('/feedback?_sort=createdAt&_order=desc')
  const showToast = useToastStore((s) => s.show)
  const [tab, setTab] = useState('pending')
  const [photo, setPhoto] = useState(null)

  const approve = async (f) => {
    try {
      await api.patch(`/feedback/${f.id}`, { status: 'approved' })
      showToast('Feedback approved. It is now public.')
      retry()
    } catch (err) {
      showToast(errorMessage(err))
    }
  }

  // Rejecting spam: the order no longer counts for rewards, and the customer can write feedback again
  const reject = async (f) => {
    if (!window.confirm('Reject this feedback? The order will stop counting for rewards until the customer writes it again.')) return
    try {
      await api.patch(`/feedback/${f.id}`, { status: 'rejected' })
      await api.patch(`/orders/${f.orderId}`, { feedbackGiven: false })
      showToast('Feedback rejected.')
      retry()
    } catch (err) {
      showToast(errorMessage(err))
    }
  }

  const list = (data ?? []).filter((f) => f.status === tab)

  return (
    <>
      <h1>Customer feedback</h1>
      <div className="tabs" role="tablist" aria-label="Feedback status">
        {tabs.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      {loading && <Loader />}
      {error && <ErrorBox message={error} onRetry={retry} />}
      {data && (list.length ? (
        <ul className="plain admin-orders">
          {list.map((f) => (
            <li key={f.id} className="card pad">
              <div className="row"><strong>{f.customerName} · order #{f.orderId}</strong><Stars value={f.rating} /></div>
              <p className="small muted">{f.customerMobile} · {new Date(f.createdAt).toLocaleDateString()}</p>
              <p>{f.comment}</p>
              {f.photos?.length > 0 && (
                <div className="review-photos">
                  {f.photos.map((p, i) => (
                    <button key={i} type="button" className="photo-btn" onClick={() => setPhoto(p)} aria-label="View photo"><img src={p} alt="Customer's cake" /></button>
                  ))}
                </div>
              )}
              <div className="actions">
                {f.status !== 'approved' && <button className="btn btn-sm" onClick={() => approve(f)}>Approve</button>}
                {f.status !== 'rejected' && <button className="btn btn-outline btn-sm" onClick={() => reject(f)}>Reject as spam</button>}
              </div>
            </li>
          ))}
        </ul>
      ) : <p>Nothing here.</p>)}
      <Modal open={Boolean(photo)} onClose={() => setPhoto(null)} title="Customer photo" wide>
        {photo && <img className="full-photo" src={photo} alt="Customer's cake" />}
      </Modal>
    </>
  )
}
