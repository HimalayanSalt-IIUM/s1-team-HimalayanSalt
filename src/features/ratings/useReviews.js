// Feature: ratings and reviews · 2418979
// Hooks that give React components live review data.

import { useEffect, useState } from 'react'
import {
  subscribeToOrderReview,
  subscribeToVendorReviews,
} from './reviews.js'

// The review written for one order (null if none yet).
// Pass null as orderId to skip subscribing.
export function useOrderReview(orderId) {
  const [state, setState] = useState({ id: null, review: null, error: null })

  useEffect(() => {
    if (!orderId) return

    return subscribeToOrderReview(
      orderId,
      (review) => setState({ id: orderId, review, error: null }),
      (err) => setState({ id: orderId, review: null, error: err.message })
    )
  }, [orderId])

  // Still loading until Firestore answers for THIS order.
  const loading = Boolean(orderId) && state.id !== orderId

  return {
    review: state.id === orderId ? state.review : null,
    error: state.id === orderId ? state.error : null,
    loading,
  }
}

// All reviews for one shop.
// Set enabled to false (for example for guests) to skip subscribing.
export function useVendorReviews(vendorId, enabled = true) {
  const [state, setState] = useState({ id: null, reviews: [], error: null })

  const active = Boolean(vendorId) && enabled

  useEffect(() => {
    if (!active) return

    return subscribeToVendorReviews(
      vendorId,
      (reviews) => setState({ id: vendorId, reviews, error: null }),
      (err) => setState({ id: vendorId, reviews: [], error: err.message })
    )
  }, [vendorId, active])

  const current = state.id === vendorId

  return {
    reviews: active && current ? state.reviews : [],
    error: active && current ? state.error : null,
    loading: active && !current,
  }
}
