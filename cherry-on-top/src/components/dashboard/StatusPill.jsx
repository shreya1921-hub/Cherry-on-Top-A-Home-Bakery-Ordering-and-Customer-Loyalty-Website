import { memo } from 'react'
import { STATUS } from '../../utils/orderStatus.js'

function StatusPill({ status }) {
  return <span className={`pill ${status}`}>{STATUS[status] ?? status}</span>
}

export default memo(StatusPill)
