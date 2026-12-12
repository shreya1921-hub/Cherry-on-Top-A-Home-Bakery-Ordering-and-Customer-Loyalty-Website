import { memo } from 'react'

// One summary number on the baker dashboard. memo: redraws only when label or value changes.
function StatCard({ label, value }) {
  return (
    <div className="card stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

export default memo(StatCard)
