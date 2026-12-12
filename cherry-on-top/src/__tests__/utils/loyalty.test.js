import {
  GIFT_EVERY, PRIZES, countsForLoyalty, countedOrders, progressInCycle,
  cycleIndex, isLuckyDrawUnlocked, giftOrderNumber, spinForCycle,
} from '../../utils/loyalty.js'

const good = { advanceConfirmed: true, status: 'completed', feedbackGiven: true }
const make = (n) => Array.from({ length: n }, () => ({ ...good }))

describe('which orders count', () => {
  it('counts only confirmed + completed + feedback', () => {
    expect(countsForLoyalty(good)).toBe(true)
    expect(countsForLoyalty({ ...good, advanceConfirmed: false })).toBe(false)
    expect(countsForLoyalty({ ...good, status: 'preparing' })).toBe(false)
    expect(countsForLoyalty({ ...good, feedbackGiven: false })).toBe(false)
  })
  it('countedOrders ignores orders that do not qualify', () => {
    expect(countedOrders([...make(3), { ...good, feedbackGiven: false }])).toBe(3)
  })
})

describe('lucky draw rounds', () => {
  it('there are 7 prizes and a gift every 5th order', () => {
    expect(PRIZES).toHaveLength(7)
    expect(PRIZES).toEqual(expect.arrayContaining(['Tarts', 'Chocolates', 'Bombolini', 'Macarons', 'Popsicles', 'Cookies', 'Korean buns']))
    expect(GIFT_EVERY).toBe(5)
  })
  it.each([[0, false], [3, false], [4, true], [5, false], [8, false], [9, true], [14, true]])(
    'after %i counted orders the draw is unlocked: %s', (n, expected) => {
      expect(isLuckyDrawUnlocked(make(n))).toBe(expected)
    },
  )
  it('counting continues after 5 (6 to 10, 11 to 15)', () => {
    expect(progressInCycle(make(5))).toBe(0)
    expect(progressInCycle(make(7))).toBe(2)
    expect(cycleIndex(make(4))).toBe(0)
    expect(cycleIndex(make(9))).toBe(1)
    expect(cycleIndex(make(14))).toBe(2)
  })
  it('the gift goes with the 5th, 10th and 15th order', () => {
    expect(giftOrderNumber(make(4))).toBe(5)
    expect(giftOrderNumber(make(9))).toBe(10)
    expect(giftOrderNumber(make(14))).toBe(15)
  })
  it('finds the spin of a given round', () => {
    const spins = [{ cycle: 0, prize: 'Tarts' }, { cycle: 1, prize: 'Cookies' }]
    expect(spinForCycle(spins, 1).prize).toBe('Cookies')
    expect(spinForCycle(spins, 2)).toBeUndefined()
  })
  it('rejecting feedback takes an order out of the count', () => {
    const orders = make(4)
    expect(isLuckyDrawUnlocked(orders)).toBe(true)
    orders[3].feedbackGiven = false
    expect(isLuckyDrawUnlocked(orders)).toBe(false)
  })
})
