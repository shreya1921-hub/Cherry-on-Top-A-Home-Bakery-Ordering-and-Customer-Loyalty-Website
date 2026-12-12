import { useCartStore, cartTotal, cartCount } from '../../store/cartStore.js'

const cake = { productId: 1, name: 'Chocolate Truffle Cake', size: '1 kg', price: 1200, flavour: 'Chocolate', message: 'Hi', qty: 1 }

describe('cart store (Zustand)', () => {
  beforeEach(() => useCartStore.setState({ items: [] }))

  it('adds an item', () => {
    useCartStore.getState().addItem(cake)
    expect(useCartStore.getState().items).toHaveLength(1)
  })
  it('merges the same product, size, flavour and message into one line', () => {
    const { addItem } = useCartStore.getState()
    addItem(cake)
    addItem(cake)
    const { items } = useCartStore.getState()
    expect(items).toHaveLength(1)
    expect(items[0].qty).toBe(2)
  })
  it('keeps different sizes on separate lines', () => {
    const { addItem } = useCartStore.getState()
    addItem(cake)
    addItem({ ...cake, size: '500 g', price: 650 })
    expect(useCartStore.getState().items).toHaveLength(2)
  })
  it('never goes above 10 or below 1', () => {
    const { addItem, setQty } = useCartStore.getState()
    addItem({ ...cake, qty: 9 })
    addItem({ ...cake, qty: 5 })
    const key = useCartStore.getState().items[0].key
    expect(useCartStore.getState().items[0].qty).toBe(10)
    setQty(key, 0)
    expect(useCartStore.getState().items[0].qty).toBe(1)
  })
  it('removes an item and clears the cart', () => {
    const { addItem, removeItem, clear } = useCartStore.getState()
    addItem(cake)
    addItem({ ...cake, size: '500 g', price: 650 })
    removeItem(useCartStore.getState().items[0].key)
    expect(useCartStore.getState().items).toHaveLength(1)
    clear()
    expect(useCartStore.getState().items).toEqual([])
  })
  it('totals the price and the number of pieces', () => {
    const items = [{ ...cake, qty: 2 }, { ...cake, size: '500 g', price: 650, qty: 1 }]
    expect(cartTotal(items)).toBe(3050)
    expect(cartCount(items)).toBe(3)
  })
  it('is saved in localStorage so it survives a refresh', () => {
    useCartStore.getState().addItem(cake)
    expect(JSON.parse(localStorage.getItem('cot_cart')).state.items).toHaveLength(1)
  })
})
