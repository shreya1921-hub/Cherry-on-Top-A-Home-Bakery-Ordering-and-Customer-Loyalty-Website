import { timeSlots, hoursText } from '../../utils/slots.js'

describe('time slots', () => {
  it('has one slot for every open hour (10 AM to 8 PM)', () => {
    const slots = timeSlots()
    expect(slots).toHaveLength(10)
    expect(slots[0]).toBe('10:00 AM - 11:00 AM')
    expect(slots[2]).toBe('12:00 PM - 1:00 PM')
    expect(slots[9]).toBe('7:00 PM - 8:00 PM')
  })
  it('describes the opening hours', () => {
    expect(hoursText()).toBe('10:00 AM - 8:00 PM, all 7 days')
  })
})
