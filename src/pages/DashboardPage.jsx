import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'

// 2417591: Opening Hours and Sold Out feature.
import OpeningHoursEditor from '../features/opening-hours/OpeningHoursEditor.jsx'
import ShopStatusBadge from '../features/opening-hours/ShopStatusBadge.jsx'

import {
  subscribeToMyVendor,
  setVendorOpen,
} from '../services/vendors.js'

import VendorOrders from '../components/VendorOrders.jsx'
import MenuManager from '../components/MenuManager.jsx'

// WEEK 7 B6: Daily Special management component.
import SpecialManager from '../components/SpecialManager.jsx'

import {
  Loading,
  ErrorMessage,
} from '../components/Status.jsx'

// WEEK 7 B3: Vendor dashboard.
// WEEK 7 B6: Daily Special with Countdown.
export default function DashboardPage() {

  // Get the currently signed-in user.
  const { user } = useAuth()

  // Subscribe to the restaurant owned by this user.
  const {
    data: vendor,
    loading,
    error,
  } = useSubscription(
    subscribeToMyVendor,
    [user?.uid]
  )

  // Track restaurant update operations.
  const [updating, setUpdating] = useState(false)
  const [actionError, setActionError] = useState('')

  // Change whether the restaurant is open or closed.
  async function handleOpenChange(event) {

    const isOpen = event.target.checked

    setUpdating(true)
    setActionError('')

    try {

      // Update the restaurant's status in Firestore.
      await setVendorOpen(vendor.id, isOpen)

    } catch (err) {

      setActionError(
        `Could not update restaurant: ${err.message}`
      )

    } finally {

      setUpdating(false)

    }
  }

  // Wait for the vendor's restaurant to load.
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

  // Handle an account without an assigned restaurant.
  if (!vendor) {
    return (
      <section>

        <h2 className="section-title">
          Vendor Dashboard
        </h2>

        <div className="card">

          <h3>No shop assigned</h3>

          <p className="muted">
            Your account does not currently own a restaurant.
            Please contact the administrator.
          </p>

        </div>

      </section>
    )
  }

  // Prevent access to a shop that has not been approved.
  if (!vendor.approved) {
    return (
      <section>

        <h2 className="section-title">
          Vendor Dashboard
        </h2>

        <div className="card">

          <h3>Approval pending</h3>

          <p className="muted">
            Your restaurant is waiting for administrator approval.
          </p>

        </div>

      </section>
    )
  }

  return (
    <section className="vendor-dashboard">

      {/* Dashboard heading. */}
      <h2 className="section-title">
        Vendor Dashboard
      </h2>

      {/* Restaurant information and open/close control. */}
      <div className="card dashboard-shop">

        <h3>{vendor.name}</h3>

        <p className="muted">
          {vendor.location} · {vendor.openHours}
        </p>

        {/* 2417591: What students see right now. */}
        <ShopStatusBadge vendor={vendor} />

        <label className="shop-toggle">

          <input
            type="checkbox"
            checked={Boolean(vendor.isOpen)}
            disabled={updating}
            onChange={handleOpenChange}
          />

          Shop is open

        </label>

        {/* 2417591: Opening hours information. */}
        <p className="muted">
          Turn this off to close early. Students always see the
          shop as closed outside your opening hours.
        </p>

        {/* 2411761: Vendor Insights. */}
        <p>
          <Link
            to="/insights"
            className="btn btn-outline btn-small"
          >
            View insights
          </Link>
        </p>

        {/* Display errors from restaurant updates. */}
        {actionError && (
          <p className="field-error" role="alert">
            {actionError}
          </p>
        )}

      </div>

      {/* 2417591: Set the shop's opening hours. */}
      <OpeningHoursEditor vendor={vendor} />

      {/* WEEK 7 B6: Manage today's special and countdown. */}
      <SpecialManager vendorId={vendor.id} />

      {/* Dashboard management panels. */}
      <div className="dashboard-grid">

        {/* Incoming student orders. */}
        <VendorOrders ownerUid={user.uid} />

        {/* Restaurant menu management. */}
        <MenuManager vendorId={vendor.id} />

      </div>

    </section>
  )
}