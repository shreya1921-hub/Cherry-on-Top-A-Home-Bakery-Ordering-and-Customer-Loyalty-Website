import { CONFIG } from '../config.js'

// Earliest date a customer may pick: today + 2 days (fresh baking needs time)
export function getMinOrderDate(today = new Date(), days = CONFIG.minNoticeDays) {
  const d = new Date(today)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + days)
  return d
}

export const toInputDate = (d) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function isValidOrderDate(dateString, today = new Date()) {
  if (!dateString) return false
  const picked = new Date(`${dateString}T00:00:00`)
  return picked >= getMinOrderDate(today)
}
