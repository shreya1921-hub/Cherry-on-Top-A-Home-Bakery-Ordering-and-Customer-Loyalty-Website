// Test version of src/config.js (the real one reads import.meta.env, which Jest cannot parse)
const CONFIG = {
  name: 'Cherry on Top', tagline: 'Baked with Love',
  phone: '8168141009', whatsapp: '8168141009', email: 'cherryontop12@gmail.com',
  address: '33 Model Town, Pehowa, Haryana',
  mapsLink: 'https://www.google.com/maps/search/?api=1&query=33%20Model%20Town',
  mapsEmbed: '', instagram: 'https://instagram.com/cherryontop.pehowa',
  upiId: 'cherryontop@demo', payPhone: '', upiQr: '', ownerName: '',
  minNoticeDays: 2, advancePercent: 50, deliveryRatePerKm: 80,
  openHour: 10, closeHour: 20, refundHours: 24,
  shop: { lat: 29.9786, lng: 76.5815 }, shopIsApprox: false, mode: 'test',
}
const API_URL = 'http://localhost:3001'
const has = (value) => Boolean(value && String(value).trim())
module.exports = { CONFIG, API_URL, has }
