import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Zustand = global state. The cart is shared by Navbar, Product page, Cart and Checkout.
// "persist" keeps it in localStorage so the cart survives a page refresh.
export const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const imageSignature = item.referenceImage ? `${item.referenceImage.length}:${item.referenceImage.slice(0, 40)}` : ''
          const key = [item.productId, item.size, item.flavour, item.message, JSON.stringify(item.decorations || []), imageSignature].join('|')
          const existing = state.items.find((i) => i.key === key)
          if (existing) {
            return { items: state.items.map((i) => (i.key === key ? { ...i, qty: Math.min(10, i.qty + item.qty) } : i)) }
          }
          return { items: [...state.items, { ...item, key }] }
        }),
      setQty: (key, qty) =>
        set((state) => ({ items: state.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(10, qty)) } : i)) })),
      removeItem: (key) => set((state) => ({ items: state.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'cot_cart' },
  ),
)

export const cartTotal = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0)
export const cartCount = (items) => items.reduce((n, i) => n + i.qty, 0)
