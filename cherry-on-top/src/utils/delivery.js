// Delivery helpers (pure functions, no React). No imports on purpose.

// Reads coordinates from pasted text. Works with:
//   "29.9695, 76.5832"  |  .../@29.9695,76.5832,17z  |  ...!3d29.9695!4d76.5832  |  ?q=29.9695,76.5832
export function parseLatLng(text) {
  if (!text) return null
  let t = String(text).trim()
  try { t = decodeURIComponent(t) } catch { /* keep as is */ }
  const patterns = [
    /@(-?\d{1,3}\.\d+),\s*(-?\d{1,3}\.\d+)/,
    /!3d(-?\d{1,3}\.\d+)!4d(-?\d{1,3}\.\d+)/,
    /[?&](?:q|ll|query|destination)=\+?(-?\d{1,3}\.\d+),\s*\+?(-?\d{1,3}\.\d+)/,
    /^\(?\s*(-?\d{1,3}\.\d+)\s*[,\s]\s*(-?\d{1,3}\.\d+)\s*\)?$/,
  ]
  for (const p of patterns) {
    const m = t.match(p)
    if (m) {
      const lat = Number(m[1])
      const lng = Number(m[2])
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng }
    }
  }
  return null
}

// Straight-line distance in km (Haversine formula)
export function straightKm(a, b) {
  const R = 6371
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// Road distance from a free public routing service (OSRM). Throws if it fails.
export async function roadDistanceKm(from, to, signal) {
  const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false`
  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error('Routing failed')
  const data = await res.json()
  const meters = data?.routes?.[0]?.distance
  if (typeof meters !== 'number') throw new Error('No route')
  return meters / 1000
}

export const roundKm = (km) => Math.round(km * 10) / 10
export const deliveryCharge = (km, ratePerKm) => Math.round(km * ratePerKm)
