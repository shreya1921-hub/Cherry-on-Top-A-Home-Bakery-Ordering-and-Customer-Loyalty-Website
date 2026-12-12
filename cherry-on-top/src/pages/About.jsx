import { CONFIG, has } from '../config.js'
import { hoursText } from '../utils/slots.js'
import Logo from '../components/Logo.jsx'

export default function About() {
  return (
    <section className="section container narrow">
      <h1 className="section-title">About {CONFIG.name}</h1>
      <Logo className="about-logo" size={220} alt={`${CONFIG.name} logo`} />
      <p>
        {CONFIG.name} is a home bakery. Nothing is made in advance: every cake, brownie and cupcake is baked
        fresh in our own kitchen once your order is confirmed, so it reaches you at its best.
      </p>

      <h2>How we work</h2>
      <ul className="ticks">
        <li>Orders need {CONFIG.minNoticeDays} days&apos; notice. Need it sooner? Contact us first.</li>
        <li>A {CONFIG.advancePercent}% advance confirms your order, and we start baking only after we verify it.</li>
        <li>Collect it from our kitchen, or get it delivered. The delivery charge goes directly to the delivery person.</li>
        <li>We are open {hoursText()}.</li>
        <li>
          Refund: if your order is not confirmed within {CONFIG.refundHours} hours of paying the advance, email us for a refund.
          Once confirmed, the advance is not refundable.
        </li>
      </ul>

      <h2>Our story</h2>
      <p className="muted">The baker&apos;s story will be added here soon.</p>

      <h2>Contact us</h2>
      <ul className="plain contact-list">
        <li><strong>Pickup address:</strong> {CONFIG.address}</li>
        <li><strong>Phone:</strong> {has(CONFIG.phone) ? <a href={`tel:${CONFIG.phone}`}>{CONFIG.phone}</a> : 'coming soon'}</li>
        <li><strong>Email:</strong> {has(CONFIG.email) ? <a href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a> : 'coming soon'}</li>
      </ul>
    </section>
  )
}
