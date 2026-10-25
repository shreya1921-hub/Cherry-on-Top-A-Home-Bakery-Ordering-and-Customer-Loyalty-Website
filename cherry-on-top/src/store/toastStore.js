import { create } from 'zustand'

// Small toast notifications ("Added to cart", "Order placed")
export const useToastStore = create((set) => ({
  toasts: [],
  show: (message) => {
    const id = Date.now() + Math.random()
    set((s) => ({ toasts: [...s.toasts, { id, message }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3000)
  },
}))
