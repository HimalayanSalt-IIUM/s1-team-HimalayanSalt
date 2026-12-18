// Feature: Vendor Insights · 2411761
// Custom hook: gives the insights page this vendor's orders, live.

import { useEffect, useState } from 'react'
import { subscribeToVendorOrders } from '../../services/orders.js'

export function useVendorInsights(ownerUid) {
  const [state, setState] = useState({
    orders: [],
    loading: true,
    error: null,
  })

  useEffect(() => {
    // Wait until we know who the vendor is.
    if (!ownerUid) return

    // Listen to this vendor's orders with onSnapshot.
    // Firestore calls us again every time an order changes.
    const unsubscribe = subscribeToVendorOrders(
      ownerUid,
      (orders) => setState({ orders, loading: false, error: null }),
      (err) => setState({ orders: [], loading: false, error: err.message })
    )

    // Stop listening when the page closes.
    return unsubscribe
  }, [ownerUid])

  return state
}