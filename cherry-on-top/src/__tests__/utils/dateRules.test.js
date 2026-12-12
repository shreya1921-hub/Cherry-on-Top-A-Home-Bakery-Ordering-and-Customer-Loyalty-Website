import { getMinOrderDate, isValidOrderDate, toInputDate } from '../../utils/dateRules.js'

const today = new Date(2026, 9, 25, 15, 30) // 25 Oct 2026, 3:30 PM

describe('two day booking rule', () => {
  it('earliest date is today + 2 days, at midnight', () => {
    expect(toInputDate(getMinOrderDate(today))).toBe('2026-10-27')
  })
  it('rejects today, tomorrow and empty dates', () => {
    expect(isValidOrderDate('2026-10-25', today)).toBe(false)
    expect(isValidOrderDate('2026-10-26', today)).toBe(false)
    expect(isValidOrderDate('', today)).toBe(false)
  })
  it('accepts exactly 2 days ahead and later dates', () => {
    expect(isValidOrderDate('2026-10-27', today)).toBe(true)
    expect(isValidOrderDate('2026-12-01', today)).toBe(true)
  })
  it('works across a month end', () => {
    expect(toInputDate(getMinOrderDate(new Date(2026, 9, 31)))).toBe('2026-11-02')
  })
  it('does not change the date that was passed in', () => {
    const d = new Date(2026, 9, 25)
    getMinOrderDate(d)
    expect(toInputDate(d)).toBe('2026-10-25')
  })
})

describe('toInputDate', () => {
  it('pads month and day with zeros', () => {
    expect(toInputDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})
