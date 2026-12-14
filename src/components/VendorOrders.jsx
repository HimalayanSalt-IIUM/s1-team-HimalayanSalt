
import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToVendorOrders,
  updateOrderStatus,
  STATUSES,
} from '../services/orders.js'

import { Loading, ErrorMessage } from './Status.jsx'

// Display incoming orders belonging to the current vendor.
function VendorOrders({ ownerUid }) {

  // Subscribe to the vendor's orders in real time.
  const {
    data: orders,
    loading,
    error,
  } = useSubscription(
    subscribeToVendorOrders,
    [ownerUid],
    []
  )

  // Track errors when updating an order.
  const [actionError, setActionError] = useState('')

  // Track which order is currently being updated.
  const [updatingId, setUpdatingId] = useState(null)

  // Update an order to its next preparation stage.
  async function handleUpdateStatus(orderId, nextStatus) {

    setActionError('')
    setUpdatingId(orderId)

    try {

      // Update the status field in Firestore.
      await updateOrderStatus(orderId, nextStatus)

    } catch (err) {

      setActionError(
        `Could not update order: ${err.message}`
      )

    } finally {

      setUpdatingId(null)

    }
  }

  // Wait for Firestore to load incoming orders.
  if (loading) {
    return <Loading />
  }

  // Display Firestore subscription errors.
  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    )
  }

  // Only display orders that have not been collected.
  const active = orders.filter(
    (order) => order.status !== 'Collected'
  )

  return (
    <div className="card">

      {/* Display the number of active incoming orders. */}
      <h3>
        Incoming orders ({active.length})
      </h3>

      {/* Display errors from status update operations. */}
      {actionError && (
        <p className="field-error" role="alert">
          {actionError}
        </p>
      )}

      {/* Display a message when there are no active orders. */}
      {active.length === 0 && (
        <p className="muted">
          No incoming orders at the moment.
        </p>
      )}

      <ul className="cart-list">

        {active.map((order) => {

          // TODO 3: Find the next status in the workflow.
          const currentIndex = STATUSES.indexOf(order.status)

          const next = currentIndex >= 0
            ? STATUSES[currentIndex + 1]
            : undefined

          return (
            <li
              key={order.id}
              className="cart-line"
            >

              {/* Student name and requested pickup time. */}
              <p className="cart-name">
                {order.studentName} · {order.pickupTime}
              </p>

              {/* Display the student's mahallah. */}
              <p className="muted">
                {order.mahallah}
              </p>

              {/* Display ordered items and quantities. */}
              <p className="muted">
                {order.items
                  .map((item) => `${item.qty}× ${item.name}`)
                  .join(', ')}
              </p>

              {/* Display the total order price. */}
              <p className="price">
                RM {Number(order.total).toFixed(2)}
              </p>

              {/* Display the current order status. */}
              <p className="tag">
                {order.status}
              </p>

              {/* Advance the order to the next status. */}
              {next && (
                <button
                  type="button"
                  className="btn btn-small"
                  disabled={updatingId !== null}
                  onClick={() =>
                    handleUpdateStatus(order.id, next)
                  }
                >
                  {updatingId === order.id
                    ? 'Updating...'
                    : `Mark ${next}`}
                </button>
              )}

            </li>
          )
        })}

      </ul>

    </div>
  )
}

export default VendorOrders
