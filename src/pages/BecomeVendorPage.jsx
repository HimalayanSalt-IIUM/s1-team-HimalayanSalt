
import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  applyAsVendor,
  subscribeToMyVendor,
} from '../services/vendors.js'

import {
  Loading,
  ErrorMessage,
} from '../components/Status.jsx'

// Allow students to apply to open their own shop.
function BecomeVendorPage() {

  // Get the currently signed-in user.
  const { user } = useAuth()

  // Listen to the user's existing vendor application.
  const {
    data: myVendor,
    loading,
    error: subscriptionError,
  } = useSubscription(subscribeToMyVendor, [user?.uid])

  // Store the application form values.
  const [values, setValues] = useState({
    name: '',
    location: '',
    openHours: '',
  })

  // Track form errors and submission status.
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Wait for Firestore to load the user's application.
  if (loading) return <Loading />

  // Display any Firestore subscription errors.
  if (subscriptionError) {
    return <ErrorMessage message={subscriptionError} />
  }

  // If the user already has a shop application,
  // display its current approval status.
  if (myVendor) {
    return myVendor.approved ? (

      <section className="card">
        <h2>Application approved</h2>

        <p>Your shop has been approved.</p>

        <Link to="/dashboard">
          Go to your dashboard
        </Link>
      </section>

    ) : (

      <section className="card">
        <h2>Application pending</h2>

        <p className="muted">
          Your application is waiting for an admin.
        </p>
      </section>

    )
  }

  // Update form values when the user types.
  function handleChange(e) {
    const { name, value } = e.target

    setValues((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Submit a new vendor application.
  async function handleSubmit(e) {
    e.preventDefault()

    setError('')

    // Make sure all required fields are filled in.
    if (Object.values(values).some((v) => v.trim() === '')) {
      setError('Fill in all three fields.')
      return
    }

    setSubmitting(true)

    try {

      // Save the application in Cloud Firestore.
      await applyAsVendor(user, values)

    } catch (err) {

      setError(`Could not submit application: ${err.message}`)

    } finally {

      setSubmitting(false)

    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>

      <h2>Open a shop on CampusEats</h2>

      <p className="muted">
        Submit your shop details for admin approval.
      </p>

      {/* Shop name */}
      <label htmlFor="name">
        Shop name
      </label>

      <input
        id="name"
        name="name"
        value={values.name}
        onChange={handleChange}
        required
      />

      {/* Shop location */}
      <label htmlFor="location">
        Location
      </label>

      <input
        id="location"
        name="location"
        value={values.location}
        onChange={handleChange}
        required
      />

      {/* Shop opening hours */}
      <label htmlFor="openHours">
        Opening hours
      </label>

      <input
        id="openHours"
        name="openHours"
        value={values.openHours}
        onChange={handleChange}
        placeholder="e.g. 8:00 AM - 10:00 PM"
        required
      />

      {/* Display validation or Firestore errors. */}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}

      {/* Prevent duplicate submissions while saving. */}
      <button
        type="submit"
        className="btn"
        disabled={submitting}
      >
        {submitting ? 'Submitting...' : 'Apply'}
      </button>

    </form>
  )
}

export default BecomeVendorPage
