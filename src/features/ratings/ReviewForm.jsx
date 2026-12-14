// Feature: ratings and reviews · 2418979
// The form a student uses to rate an order after pickup.

import { useState } from 'react'
import { StarInput } from './StarRating.jsx'
import { submitReview } from './reviews.js'
import { MAX_COMMENT_LENGTH, validateReview } from './ratingsLogic.js'

export default function ReviewForm({ order, user }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    // Check the stars and comment before contacting Firestore.
    const { valid, errors } = validateReview({ rating, comment })

    if (!valid) {
      setError(Object.values(errors)[0])
      return
    }

    setBusy(true)

    try {
      await submitReview(user, order, { rating, comment })
      // The live listener in OrderReview swaps this form
      // for the saved review, so nothing else is needed here.
    } catch (err) {
      setError(
        err.code === 'permission-denied'
          ? 'This order cannot be reviewed. Only the student who collected it can review it, once.'
          : `Could not save your review: ${err.message}`
      )
      setBusy(false)
    }
  }

  return (
    <form className="review-form" onSubmit={handleSubmit} noValidate>

      <StarInput
        name={`rating-${order.id}`}
        value={rating}
        onChange={setRating}
        disabled={busy}
      />

      <label htmlFor={`comment-${order.id}`}>
        Short review (optional)
      </label>

      <textarea
        id={`comment-${order.id}`}
        rows={3}
        maxLength={MAX_COMMENT_LENGTH}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="What was good? What could be better?"
        disabled={busy}
      />

      <p className="muted review-count">
        {comment.length}/{MAX_COMMENT_LENGTH}
      </p>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="submit"
        className="btn btn-small"
        disabled={busy}
      >
        {busy ? 'Saving...' : 'Submit review'}
      </button>

    </form>
  )
}
