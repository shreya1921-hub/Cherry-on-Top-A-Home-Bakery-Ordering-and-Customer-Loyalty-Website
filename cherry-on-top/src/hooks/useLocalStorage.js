import { useState, useEffect } from 'react'

// Custom hook: works like useState, but remembers the value in the browser (localStorage + JSON)
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved !== null ? JSON.parse(saved) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      if (value === null || value === undefined) localStorage.removeItem(key)
      else localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage may be blocked - ignore */
    }
  }, [key, value])

  return [value, setValue]
}
