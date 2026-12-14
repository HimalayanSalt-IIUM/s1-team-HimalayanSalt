// Feature: ratings and reviews · 2418979
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import {
  validateReview,
  canReviewOrder,
  summarizeReviews,
  MAX_COMMENT_LENGTH,
} from '../features/ratings/ratingsLogic.js'

// Replace Firestore with mock functions so no network is used.
vi.mock('../features/ratings/reviews.js', () => ({
  submitReview: vi.fn(),
  subscribeToOrderReview: vi.fn(),
  subscribeToVendorReviews: vi.fn(),
}))

vi.mock('../hooks/useAuth.js', () => ({
  useAuth: () => ({ user: { uid: 'student-1' }, loading: false }),
}))

vi.mock('../features/ratings/useReviews.js', () => ({
  useOrderReview: vi.fn(),
  useVendorReviews: vi.fn(),
}))

import { submitReview } from '../features/ratings/reviews.js'
import { useOrderReview } from '../features/ratings/useReviews.js'
import ReviewForm from '../features/ratings/ReviewForm.jsx'
import OrderReview from '../features/ratings/OrderReview.jsx'
import { StarInput } from '../features/ratings/StarRating.jsx'

const order = {
  id: 'order-1',
  studentUid: 'student-1',
  studentName: 'Aisyah',
  vendorId: 'v1',
  vendorName: 'Kafe Zubair',
  status: 'Collected',
}

describe('validateReview', () => {
  it('accepts 1 to 5 stars with or without a comment', () => {
    expect(validateReview({ rating: 1, comment: '' }).valid).toBe(true)
    expect(validateReview({ rating: 5, comment: 'Tasty!' }).valid).toBe(true)
  })

  it('rejects a missing or out-of-range rating', () => {
    expect(validateReview({ rating: 0, comment: '' }).errors.rating).toBeDefined()
    expect(validateReview({ rating: 6, comment: '' }).valid).toBe(false)
    expect(validateReview({ rating: 3.5, comment: '' }).valid).toBe(false)
    expect(validateReview({ rating: undefined, comment: '' }).valid).toBe(false)
  })

  it('rejects a comment that is too long', () => {
    const long = 'a'.repeat(MAX_COMMENT_LENGTH + 1)
    expect(validateReview({ rating: 4, comment: long }).errors.comment).toBeDefined()
  })
})

describe('canReviewOrder', () => {
  it('allows the student who owns a collected order', () => {
    expect(canReviewOrder(order, 'student-1', false)).toBe(true)
  })

  it('blocks other students, uncollected orders and second reviews', () => {
    expect(canReviewOrder(order, 'someone-else', false)).toBe(false)
    expect(canReviewOrder({ ...order, status: 'Ready' }, 'student-1', false)).toBe(false)
    expect(canReviewOrder(order, 'student-1', true)).toBe(false)
    expect(canReviewOrder(order, null, false)).toBe(false)
  })
})

describe('summarizeReviews', () => {
  it('returns zero for no reviews', () => {
    expect(summarizeReviews([])).toEqual({ count: 0, average: 0 })
  })

  it('averages ratings to one decimal place', () => {
    const result = summarizeReviews([{ rating: 5 }, { rating: 4 }, { rating: 4 }])
    expect(result).toEqual({ count: 3, average: 4.3 })
  })
})

describe('StarInput', () => {
  it('reports the chosen star', async () => {
    const onChange = vi.fn()
    render(<StarInput name="t" value={0} onChange={onChange} />)

    await userEvent.click(screen.getByRole('radio', { name: '4 stars' }))
    expect(onChange).toHaveBeenCalledWith(4)
  })
})

describe('ReviewForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('asks for a rating before submitting', async () => {
    render(<ReviewForm order={order} user={{ uid: 'student-1' }} />)

    await userEvent.click(screen.getByRole('button', { name: 'Submit review' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Choose a rating')
    expect(submitReview).not.toHaveBeenCalled()
  })

  it('submits the stars and comment', async () => {
    submitReview.mockResolvedValue()
    const user = { uid: 'student-1' }
    render(<ReviewForm order={order} user={user} />)

    await userEvent.click(screen.getByRole('radio', { name: '5 stars' }))
    await userEvent.type(screen.getByLabelText(/short review/i), 'Great nasi lemak')
    await userEvent.click(screen.getByRole('button', { name: 'Submit review' }))

    expect(submitReview).toHaveBeenCalledWith(user, order, {
      rating: 5,
      comment: 'Great nasi lemak',
    })
  })

  it('explains a permission error in plain words', async () => {
    submitReview.mockRejectedValue({ code: 'permission-denied', message: 'x' })
    render(<ReviewForm order={order} user={{ uid: 'student-1' }} />)

    await userEvent.click(screen.getByRole('radio', { name: '3 stars' }))
    await userEvent.click(screen.getByRole('button', { name: 'Submit review' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('cannot be reviewed')
  })
})

describe('OrderReview', () => {
  it('shows nothing before the order is collected', () => {
    useOrderReview.mockReturnValue({ review: null, loading: false, error: null })
    const { container } = render(
      <OrderReview order={{ ...order, status: 'Preparing' }} />
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('shows the form for a collected order without a review', () => {
    useOrderReview.mockReturnValue({ review: null, loading: false, error: null })
    render(<OrderReview order={order} />)
    expect(screen.getByRole('button', { name: 'Submit review' })).toBeInTheDocument()
  })

  it('shows the saved review instead of the form', () => {
    useOrderReview.mockReturnValue({
      review: { rating: 4, comment: 'Nice and quick' },
      loading: false,
      error: null,
    })
    render(<OrderReview order={order} />)

    expect(screen.getByText('Nice and quick')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Submit review' })).toBeNull()
  })
})
