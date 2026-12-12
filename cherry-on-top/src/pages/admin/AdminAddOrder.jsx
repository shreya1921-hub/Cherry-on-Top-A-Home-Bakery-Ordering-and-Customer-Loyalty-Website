import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import useFetch from '../../hooks/useFetch.js'
import InputField from '../../components/InputField.jsx'
import { Loader, ErrorBox } from '../../components/StatusMessage.jsx'
import { api, errorMessage } from '../../api.js'
import { CONFIG } from '../../config.js'
import { timeSlots } from '../../utils/slots.js'
import { isValidMobile } from '../../utils/validators.js'
import { useToastStore } from '../../store/toastStore.js'

const emptyLine = () => ({ productId: '', sizeIndex: 0, flavour: '', qty: 1 })

// For orders that come by phone / WhatsApp / in person. Linked to the customer by mobile number,
// so they can sign up later with the same number, see the order and give feedback.
export default function AdminAddOrder() {
  const { data: products, loading, error, retry } = useFetch('/products')
  const navigate = useNavigate()
  const showToast = useToastStore((s) => s.show)

  const [form, setForm] = useState({ name: '', mobile: '', fulfilment: 'pickup', date: '', time: '', address: '', notes: '', confirmed: true, advance: '' })
  const [lines, setLines] = useState([emptyLine()])
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  const byId = (id) => (products ?? []).find((p) => String(p.id) === String(id))
  const items = useMemo(() => lines.filter((l) => l.productId).map((l) => {
    const p = byId(l.productId)
    const size = p.sizes[l.sizeIndex]
    return { productId: p.id, name: p.name, size: size.label, flavour: l.flavour || p.flavours[0], message: '', qty: l.qty, price: size.price }
  }), [lines, products]) // eslint-disable-line react-hooks/exhaustive-deps
  const total = items.reduce((n, i) => n + i.price * i.qty, 0)
  const defaultAdvance = Math.ceil((total * CONFIG.advancePercent) / 100)

  const setField = (e) => {
    const { name, value, type, checked } = e.target
    const v = type === 'checkbox' ? checked : name === 'mobile' ? value.replace(/\D/g, '').slice(0, 10) : value
    setForm((f) => ({ ...f, [name]: v }))
    setErrors((er) => ({ ...er, [name]: undefined }))
  }
  const setLine = (i, patch) => setLines((all) => all.map((l, j) => (j === i ? { ...l, ...patch } : l)))

  if (loading) return <Loader />
  if (error) return <ErrorBox message={error} onRetry={retry} />

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (form.name.trim().length < 2) found.name = 'Enter the customer name.'
    if (!isValidMobile(form.mobile)) found.mobile = 'Enter a valid 10-digit mobile number.'
    if (!items.length) found.items = 'Add at least one item.'
    if (!form.date) found.date = 'Choose a date.'
    if (!form.time) found.time = 'Choose a time slot.'
    if (form.fulfilment === 'delivery' && form.address.trim().length < 5) found.address = 'Enter the delivery address.'
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    setServerError('')
    try {
      // an unused lucky draw gift for this mobile number is added to this order too
      const spins = (await api.get(`/spins?customerMobile=${form.mobile}`)).data
      const giftSpin = spins.find((s) => !s.used)
      const advanceAmount = Number(form.advance) || defaultAdvance
      const { data: order } = await api.post('/orders', {
        userId: null, customerName: form.name.trim(), customerMobile: form.mobile,
        items, total, advanceAmount, fulfilment: form.fulfilment,
        deliveryAddress: form.fulfilment === 'delivery' ? form.address.trim() : '',
        deliveryLocation: null, deliveryDistanceKm: null, estimatedDeliveryCharge: null,
        deliveryDate: form.date, deliveryTime: form.time, notes: form.notes.trim(),
        source: 'direct', upiTxnId: '', paymentScreenshot: '',
        gift: giftSpin ? giftSpin.prize : null,
        status: form.confirmed ? 'preparing' : 'awaiting_advance',
        advanceConfirmed: form.confirmed, feedbackGiven: false, createdAt: new Date().toISOString(),
      })
      if (giftSpin) await api.patch(`/spins/${giftSpin.id}`, { used: true, orderId: order.id })
      showToast(`Order #${order.id} added`)
      navigate('/admin/orders')
    } catch (err) {
      setServerError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Add order</h1>
      <p className="muted">For orders that came by phone, WhatsApp or in person. The customer can later sign up with the same mobile number to see it and give feedback.</p>
      <form className="card pad" onSubmit={submit} noValidate>
        <div className="two-col">
          <InputField id="name" label="Customer name" value={form.name} onChange={setField} error={errors.name} />
          <InputField id="mobile" label="Mobile number" inputMode="numeric" value={form.mobile} onChange={setField} error={errors.mobile} />
        </div>

        <h2>Items</h2>
        {lines.map((l, i) => {
          const p = byId(l.productId)
          return (
            <div key={i} className="item-line">
              <select aria-label="Product" value={l.productId} onChange={(e) => setLine(i, { productId: e.target.value, sizeIndex: 0, flavour: '' })}>
                <option value="">Choose a product</option>
                {products.map((pr) => <option key={pr.id} value={pr.id}>{pr.name}</option>)}
              </select>
              {p && (
                <>
                  <select aria-label="Size" value={l.sizeIndex} onChange={(e) => setLine(i, { sizeIndex: Number(e.target.value) })}>
                    {p.sizes.map((s, k) => <option key={s.label} value={k}>{s.label} - ₹{s.price}</option>)}
                  </select>
                  <select aria-label="Flavour" value={l.flavour || p.flavours[0]} onChange={(e) => setLine(i, { flavour: e.target.value })}>
                    {p.flavours.map((f) => <option key={f}>{f}</option>)}
                  </select>
                  <input aria-label="Quantity" type="number" min="1" max="20" value={l.qty} onChange={(e) => setLine(i, { qty: Math.max(1, Number(e.target.value) || 1) })} />
                </>
              )}
              {lines.length > 1 && <button type="button" className="link-btn" onClick={() => setLines((all) => all.filter((_, j) => j !== i))}>Remove</button>}
            </div>
          )
        })}
        {errors.items && <small className="error" role="alert">{errors.items}</small>}
        <p><button type="button" className="btn btn-outline btn-sm" onClick={() => setLines((all) => [...all, emptyLine()])}>+ Add another item</button></p>

        <fieldset className="radios">
          <legend>Pickup or delivery</legend>
          <label><input type="radio" name="fulfilment" value="pickup" checked={form.fulfilment === 'pickup'} onChange={setField} /> Pickup</label>
          <label><input type="radio" name="fulfilment" value="delivery" checked={form.fulfilment === 'delivery'} onChange={setField} /> Delivery</label>
        </fieldset>
        {form.fulfilment === 'delivery' && (
          <div className="field">
            <label htmlFor="address">Delivery address</label>
            <textarea id="address" name="address" rows="2" value={form.address} onChange={setField} />
            {errors.address && <small className="error" role="alert">{errors.address}</small>}
          </div>
        )}

        <div className="two-col">
          <InputField id="date" label="Date" type="date" value={form.date} onChange={setField} error={errors.date} />
          <div className="field">
            <label htmlFor="time">Time</label>
            <select id="time" name="time" value={form.time} onChange={setField}>
              <option value="">Select a time slot</option>
              {timeSlots().map((t) => <option key={t}>{t}</option>)}
            </select>
            {errors.time && <small className="error" role="alert">{errors.time}</small>}
          </div>
        </div>

        <div className="field">
          <label htmlFor="notes">Notes (optional)</label>
          <textarea id="notes" name="notes" rows="2" value={form.notes} onChange={setField} />
        </div>

        <div className="two-col">
          <InputField id="advance" label={`Advance received (₹) - leave empty for ${CONFIG.advancePercent}% = ₹${defaultAdvance}`} type="number" min="0" value={form.advance} onChange={setField} />
          <label className="check"><input type="checkbox" name="confirmed" checked={form.confirmed} onChange={setField} /> Advance received, start preparing</label>
        </div>

        <p className="total">Total: <strong>₹{total}</strong></p>
        {serverError && <p className="error" role="alert">{serverError}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save order'}</button>
      </form>
    </>
  )
}
