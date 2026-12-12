// All business details live here. They come from the .env file in the project root.
import { parseLatLng } from './utils/delivery.js'

const env = import.meta.env

// Kitchen location. Best: VITE_SHOP_LAT / VITE_SHOP_LNG. Next best: a long Google Maps link.
// Fallback: approximate centre of Pehowa (estimates are then only rough).
const envLat = parseFloat(env.VITE_SHOP_LAT)
const envLng = parseFloat(env.VITE_SHOP_LNG)
const exactShop = Number.isFinite(envLat) && Number.isFinite(envLng) ? { lat: envLat, lng: envLng } : parseLatLng(env.VITE_MAPS_LINK || '')
const PEHOWA_CENTRE = { lat: 29.9786, lng: 76.5815 }

const ADDRESS = env.VITE_ADDRESS || '33 Model Town, Pehowa, Haryana'

export const CONFIG = {
  name: 'Cherry on Top',
  tagline: 'Baked with Love',
  phone: env.VITE_PHONE || '',
  whatsapp: env.VITE_WHATSAPP || '',
  email: env.VITE_EMAIL || '',
  address: ADDRESS,
  // if no Maps link is set, a Google Maps search for the address is used
  mapsLink: env.VITE_MAPS_LINK || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`,
  mapsEmbed: env.VITE_MAPS_EMBED || '',
  instagram: env.VITE_INSTAGRAM || '',
  upiId: env.VITE_UPI_ID || '',
  payPhone: env.VITE_PAY_PHONE || '', // number customers can pay to (GPay/PhonePe)
  upiQr: env.VITE_UPI_QR || '', // optional: your own QR image, e.g. /images/upi-qr.png
  ownerName: env.VITE_OWNER_NAME || '',
  minNoticeDays: 2, // orders must be placed at least 2 days ahead
  openHour: 10, // shop opens 10:00 AM, closes 8:00 PM, 7 days a week
  closeHour: 20,
  refundHours: 24,
  advancePercent: 50,
  mode: env.MODE, // development | production
  deliveryRatePerKm: 80, // estimate shown to customers: rupees per km from the kitchen
  shop: exactShop ?? PEHOWA_CENTRE, // { lat, lng }
  shopIsApprox: !exactShop,
}

// Works on your laptop AND on your phone (same Wi-Fi) because it uses the current host name
export const API_URL = env.VITE_API_URL || `http://${window.location.hostname}:3001`

// A deployed (https) site cannot use the local port 3001, so production needs VITE_API_URL
if (env.PROD && !env.VITE_API_URL) {
  console.warn('VITE_API_URL is not set. Set it to your deployed API address before building for production.')
}

export const has = (value) => Boolean(value && String(value).trim())
