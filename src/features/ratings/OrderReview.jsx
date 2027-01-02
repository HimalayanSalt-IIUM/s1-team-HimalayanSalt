// Feature: ratings and reviews · 2418979
// Shown inside each order on the Orders page.
//   - Order not collected yet: shows nothing.
//   - Collected, no review yet: shows the review form.
//   - Already reviewed: shows the student's review (read-only).

import { StarDisplay } from './StarRating.jsx'
import ReviewForm from './ReviewForm.jsx'
import { useOrderReview } from './useReviews.js'
import { canReviewOrder } from './ratingsLogic.js'
import { useAuth } from '../../hooks/useAuth.js'

export default function OrderReview({ order }) {
  const { user } = useAuth()

  const collected = order.status === 'Collected'

  // Only listen for a review once the order is collected.
  const { review, loading, error } = useOrderReview(
    collected ? order.id : null
  )

  if (!collected) return null

  if (loading) {
    return (
      <p className="muted" role="status">
        Checking your review...
      </p>
    )
  }

  if (error) {
    return (
      <p className="field-error" role="alert">
        Could not load your review: {error}
      </p>
    )
  }

  // Already reviewed: show it. It cannot be edited.
  if (review) {
    return (
      <div className="order-review">
        <p className="cart-name">Your review</p>
        <StarDisplay value={review.rating} />
        {review.pending && <p className="muted">Waiting to send</p>}
        {review.fromCache && !review.pending && <p className="muted">Saved copy from your last visit.</p>}
        {review.comment && <p>{review.comment}</p>}
      </div>
    )
  }

  if (!canReviewOrder(order, user?.uid, false)) return null

  return (
    <div className="order-review">
      <p className="cart-name">
        How was your order from {order.vendorName}?
      </p>
      <ReviewForm order={order} user={user} />
    </div>
  )
}
