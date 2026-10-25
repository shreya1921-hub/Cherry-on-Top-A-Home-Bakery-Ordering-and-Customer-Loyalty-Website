import { CONFIG, has } from '../config.js'
import { hoursText } from '../utils/slots.js'
import WeatherWidget from '../components/WeatherWidget.jsx'

export default function Contact() {
  const waNumber = CONFIG.whatsapp.replace(/\D/g, '')
  const waText = encodeURIComponent('Hi! I need an urgent cake order. Is it possible?')
  const mailHref = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Urgent cake order')}&body=${encodeURIComponent('Hi, I need a cake urgently. Details: ')}`

  return (
    <section className="section container narrow">
      <h1 className="section-title">Contact &amp; Pickup</h1>

      <div className="card pad">
        <h2>Call, WhatsApp or email</h2>
        <ul className="plain contact-list">
          <li><strong>Phone:</strong> {has(CONFIG.phone) ? <a href={`tel:${CONFIG.phone}`}>{CONFIG.phone}</a> : 'coming soon'}</li>
          <li><strong>WhatsApp:</strong> {has(CONFIG.whatsapp) ? <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noreferrer">{CONFIG.whatsapp}</a> : 'coming soon'}</li>
          <li><strong>Email:</strong> {has(CONFIG.email) ? <a href={`mailto:${CONFIG.email}`}>{CONFIG.email}</a> : 'coming soon'}</li>
          <li><strong>Open:</strong> {hoursText()}</li>
        </ul>
      </div>

      <div className="card pad" style={{ marginTop: '1.5rem' }}>
        <h2>Pickup address</h2>
        <p>{CONFIG.address}</p>
        <a className="btn btn-sm" href={CONFIG.mapsLink} target="_blank" rel="noreferrer">Open in Google Maps</a>
        <WeatherWidget />
      </div>

      <div className="card pad urgent" style={{ marginTop: '1.5rem' }}>
        <h2>Need it urgently?</h2>
        <p>If you need a cake sooner than the usual booking time, contact us first. It is not always possible.</p>
        <div className="actions">
          {has(CONFIG.phone) && <a className="btn btn-sm" href={`tel:${CONFIG.phone}`}>Call</a>}
          {has(CONFIG.whatsapp) && <a className="btn btn-sm" href={`https://wa.me/${waNumber}?text=${waText}`} target="_blank" rel="noreferrer">WhatsApp</a>}
          {has(CONFIG.email) && <a className="btn btn-sm" href={mailHref}>Email</a>}
        </div>
      </div>
    </section>
  )
}
