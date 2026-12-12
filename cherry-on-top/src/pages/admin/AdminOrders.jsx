import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import useFetch from '../../hooks/useFetch.js'
import Modal from '../../components/Modal.jsx'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import { api, errorMessage } from '../../api.js'
import { CONFIG } from '../../config.js'
import { STATUS, STATUS_FLOW } from '../../utils/orderStatus.js'
import { useToastStore } from '../../store/toastStore.js'

const tabs = [
  ['all', 'All'],
  ['verify', 'Verify advance'],
  ['active', 'Baking / on the way'],
  ['completed', 'Completed'],
]
const filters = {
  all: () => true,
  verify: (o) => !o.advanceConfirmed && o.status === 'awaiting_advance',
  active: (o) => ['preparing', 'ready', 'out_for_delivery'].includes(o.status),
  completed: (o) => o.status === 'completed',
}
const overdue = (o) => !o.advanceConfirmed && o.status === 'awaiting_advance' && Date.now() - new Date(o.createdAt) > CONFIG.refundHours * 3600 * 1000

export default function AdminOrders() {
  const { data: orders, loading, error, retry } = useFetch('/orders?_sort=createdAt&_order=desc')
  const showToast = useToastStore((s) => s.show)
  const [tab, setTab] = useState('all')
  const [shot, setShot] = useState(null)

  const visible = useMemo(() => (orders ?? []).filter(filters[tab]), [orders, tab])

  const update = async (id, body, message) => {
    try {
      await api.patch(`/orders/${id}`, body)
      showToast(message)
      retry()
    } catch (err) {
      showToast(errorMessage(err))
    }
  }

  return (
    <>
      <div className="row"><h1>Orders</h1><Link to="/admin/add-order" className="btn btn-sm">+ Add order</Link></div>
      <div className="tabs" role="tablist" aria-label="Order filter">
        {tabs.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>

      {loading && <Loader />}
      {error && <ErrorBox message={error} onRetry={retry} />}
      {orders && (visible.length ? (
        <ul className="plain admin-orders">
          {visible.map((o) => (
            <li key={o.id} className="card pad">
              <div className="row">
                <strong>#{o.id} · {o.customerName}</strong>
                <span className={`pill ${o.status}`}>{STATUS[o.status]}</span>
              </div>
              <p className="small muted">
                {o.customerMobile} · {o.source === 'direct' ? 'Direct order' : 'Website order'} · {o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'} on {new Date(o.deliveryDate).toLocaleDateString()}{o.deliveryTime && `, ${o.deliveryTime}`}
              </p>
              {o.fulfilment === 'delivery' && (
                <p className="small">
                  📍 {o.deliveryAddress}
                  {o.deliveryLocation && <> · <a href={`https://www.google.com/maps?q=${o.deliveryLocation.lat},${o.deliveryLocation.lng}`} target="_blank" rel="noreferrer">Open exact location</a></>}
                  {o.deliveryDistanceKm != null && ` · ${o.deliveryDistanceKm} km · est. ₹${o.estimatedDeliveryCharge}`}
                </p>
              )}
              <ul className="plain">
                {o.items.map((i, idx) => <li key={idx}>{i.qty} × {i.name} ({i.size}, {i.flavour}){i.message && ` - "${i.message}"`}{i.decorations?.length ? ` · Decorations: ${i.decorations.map(d=>`${d.name} ₹${d.price}`).join(', ')}` : ''}{i.otherDecoration ? ` · Other request: ${i.otherDecoration}` : ''}{i.referenceImage && <> · <button className="link-btn" onClick={()=>setShot(i.referenceImage)}>View cake reference</button></>}</li>)}
              </ul>
              {o.gift && <p className="notice">🎁 Add free gift: <strong>{o.gift}</strong></p>}
              {o.notes && <p className="small">Note: {o.notes}</p>}
              <p>
                Total ₹{o.total} · Advance ₹{o.advanceAmount}
                {o.upiTxnId && <> · Txn ID: <strong>{o.upiTxnId}</strong></>}
                {o.paymentScreenshot && <> · <button className="link-btn" onClick={() => setShot(o.paymentScreenshot)}>View payment screenshot</button></>}
              </p>
              {overdue(o) && <p className="error">⚠ Advance not confirmed for over {CONFIG.refundHours} hours. The customer can ask for a refund.</p>}
              <div className="actions">
                {!o.advanceConfirmed && (
                  <button className="btn btn-sm" onClick={() => update(o.id, { advanceConfirmed: true, status: 'preparing' }, 'Advance confirmed. Order is now preparing.')}>Confirm advance</button>
                )}
                <label className="inline">
                  Status{' '}
                  <select value={o.status} disabled={!o.advanceConfirmed && o.status === 'awaiting_advance'}
                    onChange={(e) => update(o.id, { status: e.target.value }, 'Status updated')}>
                    {STATUS_FLOW.map((st) => <option key={st} value={st}>{STATUS[st]}</option>)}
                  </select>
                </label>
              </div>
            </li>
          ))}
        </ul>
      ) : <p>No orders here.</p>)}

      <Modal open={Boolean(shot)} onClose={() => setShot(null)} title="Order image preview" wide>
        {shot && <img className="full-photo" src={shot} alt="Payment screenshot" />}
      </Modal>
    </>
  )
}
