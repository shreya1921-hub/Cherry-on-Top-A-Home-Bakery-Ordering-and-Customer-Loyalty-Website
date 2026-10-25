import { useState, useEffect, useCallback } from 'react'
import { api, errorMessage } from '../api.js'

// Loads a customer's orders, feedback and lucky draw spins together (matched by mobile number,
// so orders the baker added directly also show up once the customer signs up).
export default function useCustomerOrders(mobile) {
  const [state, setState] = useState({ orders: [], feedback: [], spins: [], loading: true, error: null })

  const load = useCallback(async () => {
    try {
      const q = `customerMobile=${mobile}`
      const [o, f, s] = await Promise.all([
        api.get(`/orders?${q}&_sort=createdAt&_order=desc`),
        api.get(`/feedback?${q}`),
        api.get(`/spins?${q}`),
      ])
      const fresh = { orders: o.data, feedback: f.data, spins: s.data, loading: false, error: null }
      setState(fresh)
      return fresh
    } catch (err) {
      setState((st) => ({ ...st, loading: false, error: errorMessage(err) }))
      return null
    }
  }, [mobile])

  useEffect(() => { load() }, [load])

  return { ...state, reload: load }
}
