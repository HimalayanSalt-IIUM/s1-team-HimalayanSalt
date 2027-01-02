// Feature: ratings and reviews · 2418979
// Firestore service for the "reviews" collection.
//
// Each review document uses the ORDER ID as its document ID:
//   reviews/{orderId}
// That is how the rules guarantee "one review per order":
// a second review for the same order would be an update,
// and updates are not allowed.

import {
  doc,
  collection,
  onSnapshot,
  query,
  where,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'

import { db } from '../../firebase.js'
import { validateReview } from './ratingsLogic.js'

// Save a review for a collected order.
export function submitReview(user, order, { rating, comment }) {
  const { valid, errors } = validateReview({ rating, comment })

  if (!valid) {
    return Promise.reject(new Error(Object.values(errors)[0]))
  }

  if (order.status !== 'Collected') {
    return Promise.reject(
      new Error('You can review an order after you collect it.')
    )
  }

  return setDoc(doc(db, 'reviews', order.id), {
    orderId: order.id,
    vendorId: order.vendorId,
    vendorName: order.vendorName,
    studentUid: user.uid,
    studentName: order.studentName,
    rating,
    comment: (comment ?? '').trim(),
    createdAt: serverTimestamp(),
  })
}

// Listen to the review for one order (null if none).
export function subscribeToOrderReview(orderId, onData, onError) {
  return onSnapshot(
    doc(db, 'reviews', orderId),
    { includeMetadataChanges: true },
    (snapshot) => {
      onData(
        snapshot.exists()
          ? {
              ...snapshot.data(),
              id: snapshot.id,
              pending: snapshot.metadata.hasPendingWrites,
              fromCache: snapshot.metadata.fromCache,
            }
          : null
      )
    },
    onError
  )
}

// Listen to all reviews for one shop, newest first.
export function subscribeToVendorReviews(vendorId, onData, onError) {
  const q = query(
    collection(db, 'reviews'),
    where('vendorId', '==', vendorId)
  )

  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snapshot) => {
      const reviews = snapshot.docs.map((d) => ({
        ...d.data(),
        id: d.id,
        pending: d.metadata.hasPendingWrites,
        fromCache: d.metadata.fromCache,
      }))

      reviews.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now())
      )

      onData(reviews)
    },
    onError
  )
}
