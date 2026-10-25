import { CONFIG } from '../config.js'

const label = (h) => `${((h + 11) % 12) + 1}:00 ${h < 12 ? 'AM' : 'PM'}`

// One-hour pickup / delivery slots between opening and closing time
export const timeSlots = () =>
  Array.from({ length: CONFIG.closeHour - CONFIG.openHour }, (_, i) => {
    const h = CONFIG.openHour + i
    return `${label(h)} - ${label(h + 1)}`
  })

export const hoursText = () => `${label(CONFIG.openHour)} - ${label(CONFIG.closeHour)}, all 7 days`
