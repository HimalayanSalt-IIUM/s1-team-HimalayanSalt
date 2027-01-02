// Feature: ratings and reviews · 2418979
// Shown at the bottom of a shop page: the average rating
// and the reviews students have written.

import { useState } from 'react'
import { Link } from 'react-router'
import { StarDisplay } from './StarRating.jsx'
import { useVendorReviews } from './useReviews.js'
import { summarizeReviews } from './ratingsLogic.js'
import { useAuth } from '../../hooks/useAuth.js'

// Reviews shown before the "Show more" button.
const PAGE_SIZE = 5

// Format a Firestore timestamp as, for example, 14 Dec 2026.
function formatDate(timestamp) {
  if (!timestamp?.toDate) return 'just now'

  return timestamp.toDate().toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function VendorReviews({ vendorId }) {
  const { user, loading: authLoading } = useAuth()
  const [visible, setVisible] = useState(PAGE_SIZE)

  // Guests cannot read reviews (the Firestore rules require sign in).
  const { reviews, loading, error } = useVendorReviews(vendorId, Boolean(user))

  if (authLoading) return null

  if (!user) {
    return (
      <section>
        <h2 className="section-title">Ratings and reviews</h2>
        <p className="muted">
          <Link to="/login">Sign in</Link> to read what students say about this shop.
        </p>
      </section>
    )
  }

  if (loading) {
    return (
      <section>
        <h2 className="section-title">Ratings and reviews</h2>
        <p className="muted" role="status">Loading reviews...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section>
        <h2 className="section-title">Ratings and reviews</h2>
        <p className="field-error" role="alert">
          Could not load reviews: {error}
        </p>
      </section>
    )
  }

  const { count, average } = summarizeReviews(reviews)

  return (
    <section>
      <h2 className="section-title">Ratings and reviews</h2>

      {reviews.some((r) => r.fromCache) && <p className="muted">Saved copy from your last visit.</p>}

      {count === 0 ? (
        <div className="card">
          <p className="muted">
            No reviews yet. Students can review an order after they collect it.
          </p>
        </div>
      ) : (
        <div className="card">

          <div className="review-summary">
            <span className="review-average">{average.toFixed(1)}</span>
            <StarDisplay value={average} />
            <span className="muted">
              {count} {count === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          <ul className="review-list">
            {reviews.slice(0, visible).map((review) => (
              <li key={review.id}>
                <div className="review-head">
                  <span className="cart-name">{review.studentName}</span>
                  <span className="muted">{formatDate(review.createdAt)}</span>
                </div>
                <StarDisplay value={review.rating} />
                {review.pending && <p className="muted">Waiting to send</p>}
                {review.comment && <p>{review.comment}</p>}
              </li>
            ))}
          </ul>

          {reviews.length > visible && (
            <button
              type="button"
              className="btn btn-outline btn-small"
              onClick={() => setVisible(visible + PAGE_SIZE)}
            >
              Show more reviews
            </button>
          )}

        </div>
      )}
    </section>
  )
}
