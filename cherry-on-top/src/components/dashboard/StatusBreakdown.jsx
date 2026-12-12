import { useMemo } from 'react'
import { STATUS, STATUS_FLOW } from '../../utils/orderStatus.js'
import { countByStatus } from '../../utils/orderStats.js'

// Orders by status with a simple bar for each
export default function StatusBreakdown({ orders }) {
  const counts = useMemo(() => countByStatus(orders), [orders])
  const max = Math.max(1, ...Object.values(counts))
  return (
    <section aria-labelledby="breakdown-title">
      <h2 id="breakdown-title">Orders by status</h2>
      <ul className="plain card pad breakdown">
        {STATUS_FLOW.map((s) => (
          <li key={s}>
            <span className="grow-text">{STATUS[s]}</span>
            <span className="bar-track" aria-hidden="true"><span className="bar-fill" style={{ width: `${((counts[s] ?? 0) / max) * 100}%` }} /></span>
            <strong>{counts[s] ?? 0}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}
