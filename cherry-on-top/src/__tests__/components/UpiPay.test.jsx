import { render, screen } from '@testing-library/react'
import UpiPay from '../../components/UpiPay.jsx'

describe('UpiPay', () => {
  it('shows the amount, the UPI ID and the payment number', () => {
    render(<UpiPay amount={600} />)
    expect(screen.getByText(/Pay ₹600 advance/)).toBeInTheDocument()
    expect(screen.getByText('cherryontop@demo')).toBeInTheDocument()
    expect(screen.getByText('8168141009')).toBeInTheDocument()
  })
  it('builds a UPI link that already contains the exact amount', () => {
    render(<UpiPay amount={600} />)
    const href = screen.getByRole('link', { name: /Pay with UPI app/ }).getAttribute('href')
    expect(href).toMatch(/^upi:\/\/pay\?pa=cherryontop%40demo/)
    expect(href).toContain('am=600.00')
    expect(href).toContain('cu=INR')
  })
  it('creates a QR code image (the qrcode library is loaded only when needed)', async () => {
    render(<UpiPay amount={450} />)
    const qr = await screen.findByAltText('UPI QR code for ₹450')
    expect(qr.getAttribute('src')).toMatch(/^data:image\/png/)
  })
  it('warns that it is a demo', () => {
    render(<UpiPay amount={100} />)
    expect(screen.getByText(/do not pay real money/i)).toBeInTheDocument()
  })
})
