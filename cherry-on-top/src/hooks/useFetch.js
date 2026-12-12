import { useState, useEffect, useCallback } from 'react'
import { API_URL } from '../config.js'

// Custom hook: loading + error + retry for any GET request (own server path, or a full URL for third-party APIs).
// The result is saved together with the request it belongs to, so "loading" is simply: has the latest request finished?
export default function useFetch(path) {
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const [attempt, setAttempt] = useState(0)
  const key = `${path}|${attempt}`

  useEffect(() => {
    const controller = new AbortController()

    fetch(path.startsWith('http') ? path : `${API_URL}${path}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(res.status === 404 ? 'Not found' : 'Server error')
        return res.json()
      })
      .then((data) => setResult({ key, data, error: null }))
      .catch((err) => {
        if (err.name === 'AbortError') return
        const message =
          err.message === 'Failed to fetch'
            ? 'Cannot reach the server. Start the project with: npm run dev'
            : err.message
        setResult((r) => ({ key, data: r.data, error: message }))
      })

    return () => controller.abort() // cleanup
  }, [path, attempt, key])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const loading = result.key !== key
  return { data: result.data, loading, error: loading ? null : result.error, retry }
}
