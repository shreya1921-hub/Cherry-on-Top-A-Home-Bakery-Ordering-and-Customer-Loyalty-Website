import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import useCustomerOrders from '../../hooks/useCustomerOrders.js'
import FeedbackModal from '../../components/FeedbackModal.jsx'
import LuckyDrawModal from '../../components/LuckyDrawModal.jsx'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import { useToastStore } from '../../store/toastStore.js'
import { STATUS } from '../../utils/orderStatus.js'
import { isLuckyDrawUnlocked, cycleIndex, giftOrderNumber, spinForCycle } from '../../utils/loyalty.js'
import { CONFIG } from '../../config.js'

const FEEDBACK_LABEL = { pending: 'Feedback sent, waiting for approval', approved: 'Feedback approved ✓' }

export default function Orders() {
  const { user } = useAuth()
  const { orders, feedback, spins, loading, error, reload } = useCustomerOrders(user.mobile)
  const showToast = useToastStore((s) => s.show)
  const [feedbackFor, setFeedbackFor] = useState(null)
  const [draw, setDraw] = useState(null) // { cycle, giftOrderNumber } when the lucky draw popup should show

  if (loading) return <Loader />
  if (error) return <ErrorBox message={error} onRetry={reload} />
  if (!orders.length) {
    return (
      <div>
        <h2>Your orders</h2>
        <p>You have no orders yet.</p>
        <Link to="/menu" className="btn btn-sm">Browse the menu</Link>
      </div>
    )
  }

  const afterFeedback = async () => {
    setFeedbackFor(null)
    showToast('Thank you for your feedback!')
    const fresh = await reload()
    // the 4th, 9th, 14th ... counted order unlocks the lucky draw popup
    if (fresh && isLuckyDrawUnlocked(fresh.orders) && !spinForCycle(fresh.spins, cycleIndex(fresh.orders))) {
      setDraw({ cycle: cycleIndex(fresh.orders), giftOrderNumber: giftOrderNumber(fresh.orders) })
    }
  }

  const feedbackOf = (order) => feedback.find((f) => f.orderId === order.id && f.status !== 'rejected')
  const wasRejected = (order) => !order.feedbackGiven && feedback.some((f) => f.orderId === order.id && f.status === 'rejected')

  return (
    <div>
      <h2>Your orders</h2>
      <ul className="plain orders">
        {orders.map((o) => {
          const fb = feedbackOf(o)
          return (
            <li key={o.id} className="order">
              <div className="row">
                <strong>Order #{o.id}</strong>
                <span className={`pill ${o.status}`}>{STATUS[o.status]}</span>
              </div>
              <p className="small muted">
                {o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'} on {new Date(o.deliveryDate).toLocaleDateString()}
                {o.deliveryTime && `, ${o.deliveryTime}`}
              </p>
              <ul className="plain">
                {o.items.map((i, idx) => <li key={idx}>{i.qty} × {i.name} ({i.size}, {i.flavour}){i.message && ` - "${i.message}"`}</li>)}
              </ul>
              {o.gift && <p className="notice">🎁 Free gift with this order: <strong>{o.gift}</strong></p>}
              <p className="small">
                Total ₹{o.total} · Advance ₹{o.advanceAmount} {o.advanceConfirmed ? '(confirmed ✓)' : '(waiting for confirmation)'}
                {!o.advanceConfirmed && ` - email us within ${CONFIG.refundHours} hours if it is not confirmed.`}
              </p>
              {o.status === 'completed' && !o.feedbackGiven && (
                <>
                  {wasRejected(o) && <p className="error">Your earlier feedback could not be accepted. Please write it again.</p>}
                  <button className="btn btn-sm" onClick={() => setFeedbackFor(o)}>Give feedback (needed for rewards)</button>
                </>
              )}
              {fb && <p className="small">{FEEDBACK_LABEL[fb.status]}</p>}
            </li>
          )
        })}
      </ul>

      {feedbackFor && <FeedbackModal order={feedbackFor} customer={user} onClose={() => setFeedbackFor(null)} onSubmitted={afterFeedback} />}
      {draw && <LuckyDrawModal open customer={user} cycle={draw.cycle} giftOrderNumber={draw.giftOrderNumber} onClose={() => setDraw(null)} onDone={reload} />}
    </div>
  )
}
