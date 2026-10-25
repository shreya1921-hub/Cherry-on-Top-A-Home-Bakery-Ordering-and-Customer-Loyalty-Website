import { useState } from 'react'

// Mini project: counter. Parent can listen with onChange.
export default function QuantityCounter({ initial = 1, min = 1, max = 10, onChange }) {
  const [count, setCount] = useState(initial)

  const update = (next) => {
    const value = Math.min(max, Math.max(min, next))
    setCount(value)
    onChange?.(value)
  }

  return (
    <div className="counter" role="group" aria-label="Quantity">
      <button type="button" onClick={() => update(count - 1)} disabled={count <= min} aria-label="Decrease quantity">−</button>
      <output aria-live="polite">{count}</output>
      <button type="button" onClick={() => update(count + 1)} disabled={count >= max} aria-label="Increase quantity">+</button>
    </div>
  )
}
