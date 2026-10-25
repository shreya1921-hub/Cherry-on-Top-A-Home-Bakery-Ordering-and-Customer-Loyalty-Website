// Loyalty rules as pure functions (no React) so they are simple to test in Phase 3.
export const GIFT_EVERY = 5 // every 5th order gets a gift
export const PRIZES = ['Tarts', 'Chocolates', 'Bombolini', 'Macarons', 'Popsicles', 'Cookies', 'Korean buns']

// An order only COUNTS if: advance is confirmed + baker marked it completed + customer gave feedback
export const countsForLoyalty = (order) =>
  Boolean(order.advanceConfirmed && order.status === 'completed' && order.feedbackGiven)

export const countedOrders = (orders) => orders.filter(countsForLoyalty).length

// How many orders done in the current cycle (0-4). Counting continues after 5: 6-10, 11-15 ...
export const progressInCycle = (orders) => countedOrders(orders) % GIFT_EVERY

// Which gift cycle the customer is in (0 = orders 1-5, 1 = orders 6-10 ...)
export const cycleIndex = (orders) => Math.floor(countedOrders(orders) / GIFT_EVERY)

// After the 4th, 9th, 14th ... counted order the lucky draw unlocks for the NEXT order (5th, 10th, 15th)
export const isLuckyDrawUnlocked = (orders) => progressInCycle(orders) === GIFT_EVERY - 1

export const giftOrderNumber = (orders) => (cycleIndex(orders) + 1) * GIFT_EVERY

export const spinForCycle = (spins, cycle) => spins.find((s) => s.cycle === cycle)
