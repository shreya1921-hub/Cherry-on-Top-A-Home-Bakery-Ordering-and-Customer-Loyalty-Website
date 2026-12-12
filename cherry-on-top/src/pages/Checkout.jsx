import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCartStore, cartTotal } from '../store/cartStore.js'
import { useToastStore } from '../store/toastStore.js'
import useDebounce from '../hooks/useDebounce.js'
import useFetch from '../hooks/useFetch.js'
import { api } from '../api.js'
import { compressImage } from '../utils/image.js'
import { timeSlots, hoursText } from '../utils/slots.js'
import InputField from '../components/InputField.jsx'
import UpiPay from '../components/UpiPay.jsx'
import { CONFIG, API_URL, has } from '../config.js'
import { getMinOrderDate, toInputDate, isValidOrderDate } from '../utils/dateRules.js'
import { parseLatLng, straightKm, roadDistanceKm, roundKm, deliveryCharge } from '../utils/delivery.js'

export default function Checkout() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const items = useCartStore((s) => s.items)
  const clear = useCartStore((s) => s.clear)
  const showToast = useToastStore((s) => s.show)

  const [form, setForm] = useState({ fulfilment: 'pickup', date: '', time: '', address: '', locationText: '', notes: '', txn: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dist, setDist] = useState({ status: 'idle' }) // idle | loading | ok
  const [shot, setShot] = useState('') // payment screenshot (compressed)

  // an unused lucky draw gift is added to this order automatically
  const { data: mySpins } = useFetch(`/spins?customerMobile=${user.mobile}`)
  const giftSpin = (mySpins ?? []).find((sp) => !sp.used)

  const total = cartTotal(items)
  const advance = Math.ceil((total * CONFIG.advancePercent) / 100)
  const minDate = toInputDate(getMinOrderDate()) // today + 2 days
  const rate = CONFIG.deliveryRatePerKm
  const delivery = dist.status === 'ok' ? deliveryCharge(dist.km, rate) : null // estimated, paid to the rider

  // Customer pastes the location they picked in Google Maps -> we read the coordinates
  const debouncedLocation = useDebounce(form.locationText, 500)
  const coords = useMemo(() => parseLatLng(debouncedLocation), [debouncedLocation])
  const hasShop = Boolean(CONFIG.shop)

  // distance from our kitchen to the customer's pin (road distance, with a straight-line fallback)
  useEffect(() => {
    if (form.fulfilment !== 'delivery' || !coords || !hasShop) {
      setDist({ status: 'idle' })
      return undefined
    }
    let cancelled = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 7000)
    setDist({ status: 'loading' })

    roadDistanceKm(CONFIG.shop, coords, controller.signal)
      .then((km) => !cancelled && setDist({ status: 'ok', km: roundKm(km), approx: false }))
      .catch(() => !cancelled && setDist({ status: 'ok', km: roundKm(straightKm(CONFIG.shop, coords) * 1.3), approx: true }))
      .finally(() => clearTimeout(timer))

    return () => {
      cancelled = true
      controller.abort()
      clearTimeout(timer)
    }
  }, [form.fulfilment, coords, hasShop])

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setErrors((er) => ({ ...er, [e.target.name]: undefined }))
  }

  const handleShot = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      setShot(await compressImage(file, 900, 0.7))
      setErrors((er) => ({ ...er, shot: undefined }))
    } catch (err) {
      setShot('')
      setErrors((er) => ({ ...er, shot: err.message }))
    }
  }

  if (!items.length) {
    return (
      <section className="section container center">
        <h1>Nothing to checkout</h1>
        <Link to="/menu" className="btn">Browse the menu</Link>
      </section>
    )
  }

  const isDelivery = form.fulfilment === 'delivery'
  const mapsHref = has(form.address)
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(form.address.trim())}`
    : 'https://www.google.com/maps'

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = {}
    const pinned = parseLatLng(form.locationText)
    const txn = form.txn.trim()

    // checked again here, not only in the date picker
    if (!isValidOrderDate(form.date)) found.date = `Please pick a date at least ${CONFIG.minNoticeDays} days from today.`
    if (!form.time) found.time = 'Please choose a time slot.'
    if (!shot) found.shot = 'Please upload a screenshot of your payment.'
    if (isDelivery && form.address.trim().length < 10) found.address = 'Please enter your full delivery address.'
    if (isDelivery && !pinned) found.locationText = 'Please choose your exact location on Google Maps and paste it here.'
    if (txn.includes('@')) found.txn = 'That looks like a UPI ID. Please enter the 12-digit transaction / UTR number from your payment app.'
    else if (!/^[A-Za-z0-9]{12,25}$/.test(txn)) found.txn = 'Enter the 12-digit transaction / UTR number shown in your payment app.'
    setErrors(found)
    if (Object.keys(found).length) return

    setBusy(true)
    setServerError('')
    try {
      // the same payment number cannot be used for two orders
      const dup = await fetch(`${API_URL}/orders?upiTxnId=${encodeURIComponent(txn)}`).then((r) => r.json())
      if (dup.length) {
        setErrors({ txn: 'This transaction number has already been used for another order.' })
        return
      }

      const km = isDelivery && dist.status === 'ok' ? dist.km : null
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          customerName: user.name,
          customerMobile: user.mobile,
          items: items.map(({ productId, name, size, flavour, message, qty, price, basePrice, decorations, referenceImage, otherDecoration }) => ({ productId, name, size, flavour, message, qty, price, basePrice, decorations, referenceImage, otherDecoration })),
          total,
          advanceAmount: advance,
          fulfilment: form.fulfilment,
          deliveryAddress: isDelivery ? form.address.trim() : '',
          deliveryLocation: isDelivery ? pinned : null,
          deliveryDistanceKm: km,
          estimatedDeliveryCharge: km !== null ? deliveryCharge(km, rate) : null,
          deliveryDate: form.date,
          deliveryTime: form.time,
          source: 'website',
          gift: giftSpin ? giftSpin.prize : null,
          paymentScreenshot: shot,
          notes: form.notes.trim(),
          upiTxnId: txn,
          status: 'awaiting_advance',
          advanceConfirmed: false,
          feedbackGiven: false,
          createdAt: new Date().toISOString(),
        }),
      })
      if (!res.ok) throw new Error('Could not place the order. Please try again.')
      const created = await res.json()
      if (giftSpin) await api.patch(`/spins/${giftSpin.id}`, { used: true, orderId: created.id })
      clear()
      showToast('Order request sent! We start baking after we verify your advance.')
      navigate('/account/orders', { replace: true })
    } catch (err) {
      setServerError(err.message === 'Failed to fetch' ? 'Cannot reach the server. Start the project with: npm run dev' : err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="section container">
      <h1 className="section-title">Checkout</h1>
      <div className="cart-grid">
        <form className="card pad" onSubmit={handleSubmit} noValidate>
          <fieldset className="radios">
            <legend>How would you like to receive it?</legend>
            <label><input type="radio" name="fulfilment" value="pickup" checked={!isDelivery} onChange={handleChange} /> Self pickup</label>
            <label><input type="radio" name="fulfilment" value="delivery" checked={isDelivery} onChange={handleChange} /> Delivery</label>
          </fieldset>

          {!isDelivery ? (
            <div className="notice">
              <strong>Pickup address:</strong> {has(CONFIG.address) ? CONFIG.address : 'will be shared soon'}
              {has(CONFIG.mapsLink) && <> · <a href={CONFIG.mapsLink} target="_blank" rel="noreferrer">Open in Maps</a></>}
            </div>
          ) : (
            <>
              <div className="notice">
                Delivery charge is <strong>₹{rate} per km</strong> from our kitchen. You pay it directly to the delivery person.
                It is <strong>not included</strong> in the total below.
              </div>

              <div className="field">
                <label htmlFor="address">Delivery address</label>
                <textarea id="address" name="address" rows="3" value={form.address} onChange={handleChange} aria-invalid={Boolean(errors.address)} />
                {errors.address && <small className="error" role="alert">{errors.address}</small>}
              </div>

              <div className="field">
                <span className="label">Choose your exact location</span>
                <ol className="how">
                  <li>Open Google Maps with the button below.</li>
                  <li>Find your house and drop a pin (press and hold on the map).</li>
                  <li>Copy the two numbers shown for the pin (like 29.9695, 76.5832), or the full map link.</li>
                  <li>Paste them in the box below.</li>
                </ol>
                <a className="btn btn-outline btn-sm" href={mapsHref} target="_blank" rel="noreferrer">Open Google Maps</a>
              </div>

              <InputField id="locationText" label="Paste your location here" value={form.locationText} onChange={handleChange}
                error={errors.locationText} placeholder="e.g. 29.9695, 76.5832" />

              <div className="notice" aria-live="polite">
                {!form.locationText.trim() && 'Your delivery estimate will appear here after you paste your location.'}
                {form.locationText.trim() && form.locationText === debouncedLocation && !coords &&
                  'We could not read this location. Please paste the two numbers shown for your pin (like 29.9695, 76.5832). Short links such as maps.app.goo.gl do not work.'}
                {coords && !hasShop && `Location received. We will tell you the exact delivery charge (₹${rate} per km) after seeing it.`}
                {coords && hasShop && dist.status === 'loading' && 'Calculating distance...'}
                {coords && hasShop && dist.status === 'ok' && (
                  <>
                    Distance from our kitchen: <strong>about {dist.km} km</strong>{dist.approx && ' (approx.)'}.<br />
                    Delivery charge: <strong>₹{delivery}</strong> (₹{rate} × {dist.km} km), paid to the delivery person.<br />
                    <strong>Overall you will pay about ₹{total + delivery}</strong>: ₹{advance} now as advance, and about ₹{total - advance + delivery} in hand on delivery
                    (₹{total - advance} balance + ₹{delivery} delivery). The final delivery amount may differ a little.
                  </>
                )}
              </div>
            </>
          )}

          <InputField id="date" label="Pickup / delivery date" type="date" min={minDate} value={form.date} onChange={handleChange} error={errors.date}
            hint={`Earliest date: ${minDate}. Need it sooner? Call/WhatsApp us first.`} />

          <div className="field">
            <label htmlFor="time">{isDelivery ? 'Delivery' : 'Pickup'} time</label>
            <select id="time" name="time" value={form.time} onChange={handleChange} aria-invalid={Boolean(errors.time)}>
              <option value="">Select a time slot</option>
              {timeSlots().map((t) => <option key={t}>{t}</option>)}
            </select>
            {errors.time ? <small className="error" role="alert">{errors.time}</small> : <small>We are open {hoursText()}.</small>}
          </div>

          <div className="field">
            <label htmlFor="notes">Notes (optional)</label>
            <textarea id="notes" name="notes" rows="2" value={form.notes} onChange={handleChange} />
          </div>

          <h2>Advance payment</h2>
          <UpiPay amount={advance} />
          <p className="notice">
            Your order is <strong>not confirmed</strong> until we verify the payment, and we start baking only after that.
            If it is not confirmed within {CONFIG.refundHours} hours, email us for a refund. Confirmed orders are not refundable.
          </p>
          <InputField id="txn" label="Transaction / UTR number" value={form.txn} onChange={handleChange} error={errors.txn}
            hint="12-digit number from your payment app after paying (not your UPI ID)" />

          <div className="field">
            <label htmlFor="shot">Payment screenshot</label>
            <input id="shot" type="file" accept="image/*" onChange={handleShot} aria-invalid={Boolean(errors.shot)} />
            {errors.shot && <small className="error" role="alert">{errors.shot}</small>}
            {shot && <img className="shot-preview" src={shot} alt="Your payment screenshot" />}
          </div>

          {giftSpin && <p className="notice">🎁 Your free gift <strong>{giftSpin.prize}</strong> will be added to this order.</p>}
          {serverError && <p className="error" role="alert">{serverError}</p>}
          <button className="btn full" disabled={busy || (isDelivery && dist.status === 'loading')}>{busy ? 'Sending...' : 'Send order request'}</button>
        </form>

        <aside className="card pad summary">
          <h2>Order summary</h2>
          <ul className="plain">
            {items.map((i) => <li key={i.key} className="row"><span>{i.qty} × {i.name} ({i.size})</span><span>₹{i.price * i.qty}</span></li>)}
          </ul>
          <p className="row"><span>Total</span><strong>₹{total}</strong></p>
          <p className="row"><span>Advance now</span><strong>₹{advance}</strong></p>
          <p className="row"><span>Balance later</span><strong>₹{total - advance}</strong></p>
          {isDelivery && delivery !== null && (
            <>
              <p className="row muted"><span>Delivery charge (to rider, approx.)</span><span>~₹{delivery}</span></p>
              <p className="row"><span>Pay on delivery (balance + delivery)</span><strong>~₹{total - advance + delivery}</strong></p>
              <p className="row"><span>Grand total incl. delivery</span><strong>~₹{total + delivery}</strong></p>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}
