import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import useCustomerOrders from '../../hooks/useCustomerOrders.js'
import LuckyDrawModal from '../../components/LuckyDrawModal.jsx'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import { GIFT_EVERY, progressInCycle, isLuckyDrawUnlocked, cycleIndex, giftOrderNumber, spinForCycle, countedOrders } from '../../utils/loyalty.js'

export default function Rewards() {
  const { user } = useAuth()
  const { orders, spins, loading, error, reload } = useCustomerOrders(user.mobile)
  const [open, setOpen] = useState(false)

  if (loading) return <Loader />
  if (error) return <ErrorBox message={error} onRetry={reload} />

  const done = progressInCycle(orders)
  const cycle = cycleIndex(orders)
  const canSpin = isLuckyDrawUnlocked(orders) && !spinForCycle(spins, cycle)

  return (
    <div>
      <h2>Your rewards</h2>
      <p>
        An order counts once your advance is confirmed, the order is completed, and you have shared your feedback.
        After every 4th counted order you win a lucky draw gift with your next (5th, 10th, 15th...) order.
      </p>
      <div className="progress" role="progressbar" aria-valuemin="0" aria-valuemax={GIFT_EVERY} aria-valuenow={done} aria-label="Loyalty progress">
        <div className="bar" style={{ width: `${(done / GIFT_EVERY) * 100}%` }} />
      </div>
      <p><strong>{done} / {GIFT_EVERY}</strong> orders in this round · {countedOrders(orders)} counted in total</p>

      {canSpin && (
        <div className="notice">
          🎁 You unlocked the lucky draw! Your next order is order number {giftOrderNumber(orders)}.{' '}
          <button className="btn btn-sm" onClick={() => setOpen(true)}>Spin the wheel</button>
        </div>
      )}

      {spins.length > 0 && (
        <>
          <h3>Your gifts</h3>
          <ul className="plain">
            {spins.map((s) => (
              <li key={s.id}>🎁 <strong>{s.prize}</strong> - {s.used ? `added to order #${s.orderId}` : 'will be added to your next order'}</li>
            ))}
          </ul>
        </>
      )}

      {open && <LuckyDrawModal open customer={user} cycle={cycle} giftOrderNumber={giftOrderNumber(orders)} onClose={() => setOpen(false)} onDone={reload} />}
    </div>
  )
}
