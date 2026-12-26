// Feature: Vendor Insights · 2411761
// Vendor-only page: best sellers and busy hours for this vendor's shop.

import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useVendorInsights } from './useVendorInsights.js'
import {
  PERIODS,
  filterByPeriod,
  summarizeOrders,
  getBestSellers,
  getBusyHours,
  formatHour,
} from './insightsLogic.js'
import './insights.css'
import { useOnline } from './useOnline.js'

// Show money as "RM 12.50".
function formatRM(amount) {
  return `RM ${amount.toFixed(2)}`
}

export default function InsightsPage() {
  const { user } = useAuth()

  // Live orders for this vendor's shop.
  const { orders, loading, error } = useVendorInsights(user?.uid)

    // False when the browser has no internet.
  const online = useOnline()

  // The chosen period. All time shows something even with old orders.
  const [period, setPeriod] = useState('all')

  if (loading) {
    return (
      <p className="muted" role="status">
        Loading insights…
      </p>
    )
  }

  if (error) {
    return (
      <p className="field-error" role="alert">
        Could not load insights: {error}
      </p>
    )
  }

  // Work out the numbers for the chosen period.
  const shown = filterByPeriod(orders, period)
  const summary = summarizeOrders(shown)
  const bestSellers = getBestSellers(shown)
  const busyHours = getBusyHours(shown)

  // The busiest hour gets a full-width bar.
  const maxCount = Math.max(...busyHours.map((h) => h.count), 1)

  return (
    <section>
      <p>
        <Link to="/dashboard">← Dashboard</Link>
      </p>

      <h2 className="section-title">Shop insights</h2>

      {/* Offline: the orders come from Firestore's saved copy. */}
      {!online && (
        <p className="insights-offline" role="status">
          You are offline. Showing the orders saved on this device.
        </p>
      )}

      {/* Period buttons. */}
      <div className="insights-periods">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="insights-period"
            aria-pressed={period === p.id}
            onClick={() => setPeriod(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="muted">No orders in this period.</p>
      ) : (
        <>
          {/* Summary figures. */}
          <div className="card insights-summary">
            <div>
              <p className="muted">Orders</p>
              <p className="insights-figure">{summary.orderCount}</p>
            </div>
            <div>
              <p className="muted">Sales</p>
              <p className="insights-figure">{formatRM(summary.sales)}</p>
            </div>
            <div>
              <p className="muted">Items sold</p>
              <p className="insights-figure">{summary.itemsSold}</p>
            </div>
          </div>

          {/* Top 5 items by quantity. */}
          <h3 className="section-title">Best sellers</h3>
          <ol className="card insights-best">
            {bestSellers.map((item) => (
              <li key={item.itemId}>
                <span>{item.name}</span>
                <span className="muted">{item.qty} sold</span>
                <span>{formatRM(item.sales)}</span>
              </li>
            ))}
          </ol>

          {/* Orders per pickup hour. */}
          <h3 className="section-title">Busy hours (by pickup time)</h3>
          <div className="card">
            {busyHours.length === 0 ? (
              <p className="muted">No pickup times recorded.</p>
            ) : (
              busyHours.map((h) => (
                <div key={h.hour} className="insights-hour">
                  <span>{formatHour(h.hour)}</span>
                  <div className="insights-track">
                    <div
                      className="insights-bar"
                      style={{ width: `${(h.count / maxCount) * 100}%` }}
                    />
                  </div>
                  <span>{h.count}</span>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </section>
  )
}