// Feature: ratings and reviews · 2418979
// Pure helper functions (no Firebase), so they are easy to test.

// A short review: students can write up to 280 characters.
export const MAX_COMMENT_LENGTH = 280

// Words shown beside the stars while the student chooses.
export const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very good',
  5: 'Excellent',
}

// Check a review before it is sent to Firestore.
// The stars are required. The written comment is optional.
export function validateReview({ rating, comment }) {
  const errors = {}

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Choose a rating from 1 to 5 stars.'
  }

  if ((comment ?? '').trim().length > MAX_COMMENT_LENGTH) {
    errors.comment =
      `Keep your review to ${MAX_COMMENT_LENGTH} characters or fewer.`
  }

  return { valid: Object.keys(errors).length === 0, errors }
}

// Only the student who placed the order can review it,
// only after it is Collected, and only once.
export function canReviewOrder(order, uid, alreadyReviewed) {
  return Boolean(
    order &&
    uid &&
    order.studentUid === uid &&
    order.status === 'Collected' &&
    !alreadyReviewed
  )
}

// Work out the average rating and number of reviews for a shop.
// The average is rounded to one decimal place (e.g. 4.3).
export function summarizeReviews(reviews) {
  const count = reviews.length

  if (count === 0) {
    return { count: 0, average: 0 }
  }

  const total = reviews.reduce((sum, r) => sum + r.rating, 0)

  return {
    count,
    average: Math.round((total / count) * 10) / 10,
  }
}
