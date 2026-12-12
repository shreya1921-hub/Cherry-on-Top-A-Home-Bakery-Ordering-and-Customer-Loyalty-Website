import { memo } from 'react'
import StatusPill from './StatusPill.jsx'
import { formatINR } from '../../utils/orderStats.js'

function OrderRow({ order }) {
  return (
    <li className="order-row">
      <span>#{order.id}</span>
      <span className="grow-text">{order.customerName}</span>
      <span>{formatINR(order.total)}</span>
      <StatusPill status={order.status} />
    </li>
  )
}

export default memo(OrderRow)
