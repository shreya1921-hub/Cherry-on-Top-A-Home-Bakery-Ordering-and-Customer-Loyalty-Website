import { useEffect, useState } from 'react'
import { CONFIG, has } from '../config.js'
import { useToastStore } from '../store/toastStore.js'

// Shows where to pay the advance: QR code, UPI ID, payment number and a "pay with UPI app" button.
export default function UpiPay({ amount }) {
  const showToast = useToastStore((s) => s.show)
  const [qrState, setQrState] = useState({ link: '', url: '' })
  const [ownQrFailed, setOwnQrFailed] = useState(false)

  const payPhone = CONFIG.payPhone || CONFIG.phone
  const useOwnQr = has(CONFIG.upiQr) && !ownQrFailed
  const upiLink = has(CONFIG.upiId)
    ? `upi://pay?pa=${encodeURIComponent(CONFIG.upiId)}&pn=${encodeURIComponent(CONFIG.name)}&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent('Advance - ' + CONFIG.name)}`
    : ''

  const qr = !useOwnQr && qrState.link === upiLink ? qrState.url : ''

  // QR is generated from the UPI link, so it already contains the exact amount
  useEffect(() => {
    if (!upiLink || useOwnQr) return undefined
    let cancelled = false
    // code splitting: the qrcode library is downloaded only when a QR is needed
    import('qrcode')
      .then(({ default: QRCode }) => QRCode.toDataURL(upiLink, { width: 240, margin: 1 }))
      .then((url) => !cancelled && setQrState({ link: upiLink, url }))
      .catch(() => {})
    return () => { cancelled = true }
  }, [upiLink, useOwnQr])

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text)
      showToast(`${label} copied`)
    } catch {
      showToast('Could not copy. Please select it and copy manually.')
    }
  }

  if (!has(CONFIG.upiId) && !has(CONFIG.upiQr) && !has(payPhone)) {
    return <p className="notice">Payment details (UPI ID / QR) will be shared soon. Please contact us to pay your advance.</p>
  }

  return (
    <div className="pay-box">
      <p className="pay-amount">Pay ₹{amount} advance to:</p>
      <div className="pay-grid">
        {(useOwnQr || qr) && (
          <figure className="qr">
            {useOwnQr
              ? <img src={CONFIG.upiQr} alt="UPI QR code" onError={() => setOwnQrFailed(true)} />
              : <img src={qr} alt={`UPI QR code for ₹${amount}`} />}
            <figcaption className="small muted">
              Scan with any UPI app{useOwnQr && `, then enter ₹${amount}`}
            </figcaption>
          </figure>
        )}
        <dl className="pay-details">
          {has(CONFIG.upiId) && (
            <>
              <dt>UPI ID</dt>
              <dd><strong>{CONFIG.upiId}</strong> <button type="button" className="link-btn" onClick={() => copy(CONFIG.upiId, 'UPI ID')}>Copy</button></dd>
            </>
          )}
          {has(payPhone) && (
            <>
              <dt>Payment number</dt>
              <dd><strong>{payPhone}</strong> <button type="button" className="link-btn" onClick={() => copy(payPhone, 'Number')}>Copy</button></dd>
            </>
          )}
        </dl>
      </div>
      {upiLink && <a className="btn btn-sm" href={upiLink}>Pay with UPI app (on phone)</a>}
      <p className="small muted">Demo project: these are sample payment details, do not pay real money. After paying, enter the transaction / UTR number below.</p>
    </div>
  )
}
