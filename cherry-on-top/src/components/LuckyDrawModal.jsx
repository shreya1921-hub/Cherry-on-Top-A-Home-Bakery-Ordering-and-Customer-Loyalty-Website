import { useState } from 'react'
import Modal from './Modal.jsx'
import LuckyWheel from './LuckyWheel.jsx'
import { api, errorMessage } from '../api.js'

// Popup shown after the 4th, 9th, 14th ... feedback. The result is saved before the wheel moves,
// so refreshing the page cannot give a second spin.
export default function LuckyDrawModal({ open, onClose, customer, cycle, giftOrderNumber, onDone }) {
  const [prize, setPrize] = useState(null)
  const [error, setError] = useState('')

  const saveSpin = async (picked) => {
    setError('')
    try {
      const existing = await api.get(`/spins?customerMobile=${customer.mobile}`)
      if (existing.data.some((s) => s.cycle === cycle)) throw new Error('You have already used this lucky draw.')
      await api.post('/spins', {
        customerMobile: customer.mobile, customerName: customer.name, cycle, prize: picked,
        used: false, orderId: null, createdAt: new Date().toISOString(),
      })
    } catch (err) {
      setError(err.message?.includes('already') ? err.message : errorMessage(err))
      throw err
    }
  }

  const handleClose = () => {
    onClose()
    if (prize) onDone?.()
  }

  return (
    <Modal open={open} onClose={handleClose} title="🎉 You unlocked the lucky draw!">
      {prize ? (
        <div className="center">
          <p className="script big">{prize}</p>
          <p>Your gift is <strong>{prize}</strong>. It will be added to your <strong>order number {giftOrderNumber}</strong>, your next order.</p>
          <button className="btn" onClick={handleClose}>Great!</button>
        </div>
      ) : (
        <>
          <p>Thank you for your feedback! Your next order is order number {giftOrderNumber}. Spin the wheel to win a free gift with it.</p>
          <LuckyWheel onSpin={saveSpin} onFinished={setPrize} />
          {error && <p className="error" role="alert">{error}</p>}
        </>
      )}
    </Modal>
  )
}
