
import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToPendingVendors,
  approveVendor,
} from '../services/vendors.js'

import {
  Loading,
  ErrorMessage,
} from '../components/Status.jsx'

// Admins can review and approve pending shop applications.
function AdminPage() {

  // Listen to pending vendor applications in real time.
  const {
    data: pending,
    loading,
    error,
  } = useSubscription(
    subscribeToPendingVendors,
    [],
    []
  )

  // Store approval success or error messages.
  const [message, setMessage] = useState('')

  // Track which vendor is currently being approved.
  const [approvingId, setApprovingId] = useState(null)

  // Approve a vendor application.
  async function handleApprove(vendor) {

    setApprovingId(vendor.id)
    setMessage('')

    try {

      // Approve the shop and promote its owner to vendor.
      // Both changes happen in one Firestore batch.
      await approveVendor(vendor)

      setMessage(`${vendor.name} approved.`)

    } catch (err) {

      setMessage(`Could not approve: ${err.message}`)

    } finally {

      setApprovingId(null)

    }
  }

  // Wait for Firestore to load the pending applications.
  if (loading) return <Loading />

  // Display Firestore subscription errors.
  if (error) {
    return <ErrorMessage message={error} />
  }

  return (
    <section>

      {/* Page heading */}
      <h2 className="section-title">
        Shop applications
      </h2>

      <p className="muted">
        Review and approve new CampusEats vendors.
      </p>

      {/* Display the result of an approval operation. */}
      {message && (
        <p role="status">
          {message}
        </p>
      )}

      {/* Display a message when no applications are pending. */}
      {pending.length === 0 && (
        <p className="muted">
          No applications waiting.
        </p>
      )}

      {/* Display all pending vendor applications. */}
      <ul className="order-list">

        {pending.map((vendor) => (
          <li
            key={vendor.id}
            className="card row"
          >

            <div>

              {/* Shop name */}
              <p className="cart-name">
                {vendor.name}
              </p>

              {/* Shop location */}
              <p className="muted">
                {vendor.location}
              </p>

              {/* Shop opening hours */}
              <p className="muted">
                {vendor.openHours}
              </p>

            </div>

            {/* Approve the vendor application. */}
            <button
              type="button"
              className="btn btn-small"
              disabled={approvingId !== null}
              onClick={() => handleApprove(vendor)}
            >
              {approvingId === vendor.id
                ? 'Approving...'
                : 'Approve'}
            </button>

          </li>
        ))}

      </ul>

    </section>
  )
}

export default AdminPage
