// Feature: opening hours and sold out · 2417591
import './openingHours.css'
import { getShopStatus } from './openingHoursLogic.js'
import { useNow } from './useNow.js'

// variant "badge"  = small pill (shop cards)
// variant "banner" = wide notice (shop page)
export default function ShopStatusBadge({ vendor, variant = 'badge' }) {
  const now = useNow()
  const status = getShopStatus(vendor, now)

  if (variant === 'banner') {
    return (
      <div className={`shop-banner ${status.state}`} role="status">
        <strong>{status.label}</strong>
        {status.detail && <span> · {status.detail}</span>}
      </div>
    )
  }

  return (
    <span className={`status ${status.state}`} title={status.detail}>
      {status.label}
    </span>
  )
}