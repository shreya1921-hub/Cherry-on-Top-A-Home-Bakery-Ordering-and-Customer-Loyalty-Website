import { useState, useEffect, useCallback } from 'react'
import { API_URL } from '../config.js'

// Custom hook: loading + error + retry for any GET request (own server path, or a full URL for third-party APIs)
export default function useFetch(path) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState((s) => ({ ...s, loading: true, error: null }))

    fetch(path.startsWith('http') ? path : `${API_URL}${path}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 404 ? 'Not found' : 'Server error')
        return res.json()
      })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return
        const message =
          err.message === 'Failed to fetch'
            ? 'Cannot reach the server. Start the project with: npm run dev'
            : err.message
        setState({ data: null, loading: false, error: message })
      })

    return () => controller.abort() // cleanup
  }, [path, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
