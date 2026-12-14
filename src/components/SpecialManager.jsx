
import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToMenu,
  setDailySpecial,
  clearDailySpecial,
} from '../services/vendors.js'

import {
  Loading,
  ErrorMessage,
} from './Status.jsx'

// Convert a JavaScript Date into a local datetime-local value.
function toLocalInputValue(date) {

  const offset = date.getTimezoneOffset() * 60 * 1000

  return new Date(date.getTime() - offset)
    .toISOString()
    .slice(0, 16)
}

// WEEK 7 B6: Daily Special with Countdown.
export default function SpecialManager({ vendorId }) {

  // Subscribe to the vendor's menu in real time.
  const {
    data: menu,
    loading,
    error,
  } = useSubscription(
    subscribeToMenu,
    [vendorId],
    []
  )

  // Store the selected menu item.
  const [itemId, setItemId] = useState('')

  // Store the countdown deadline.
  const [endsAt, setEndsAt] = useState('')

  // Track database operations.
  const [busy, setBusy] = useState(false)

  // Store feedback messages.
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Find available menu items.
  const availableItems = menu.filter(
    (item) => item.available === true
  )

  // Find the currently configured Daily Special.
  const currentSpecial = menu.find(
    (item) => item.special === true
  )

  // Convert the Firestore Timestamp into a JavaScript Date.
  const currentDeadline =
    currentSpecial?.specialEndsAt?.toDate?.() ?? null

  // Save the selected Daily Special.
  async function handleSave(event) {

    event.preventDefault()

    setActionError('')
    setSuccessMessage('')

    // Validate the selected menu item.
    if (!itemId) {
      setActionError('Please select a menu item.')
      return
    }

    // Validate the countdown deadline.
    const deadline = new Date(endsAt)

    if (!endsAt || Number.isNaN(deadline.getTime())) {
      setActionError('Please enter a valid end date and time.')
      return
    }

    // Ensure the deadline is in the future.
    if (deadline.getTime() <= Date.now()) {
      setActionError('The end time must be in the future.')
      return
    }

    setBusy(true)

    try {

      // Save the special and its deadline to Firestore.
      await setDailySpecial(
        vendorId,
        itemId,
        deadline
      )

      setSuccessMessage(
        'Daily Special updated successfully.'
      )

    } catch (err) {

      setActionError(
        `Could not save Daily Special: ${err.message}`
      )

    } finally {

      setBusy(false)

    }
  }

  // Remove the current Daily Special.
  async function handleClear() {

    const confirmed = window.confirm(
      'Remove the current Daily Special?'
    )

    if (!confirmed) return

    setBusy(true)
    setActionError('')
    setSuccessMessage('')

    try {

      await clearDailySpecial(vendorId)

      // Reset the form.
      setItemId('')
      setEndsAt('')

      setSuccessMessage(
        'Daily Special removed successfully.'
      )

    } catch (err) {

      setActionError(
        `Could not remove Daily Special: ${err.message}`
      )

    } finally {

      setBusy(false)

    }
  }

  // Load the current special into the editing form.
  function handleEdit() {

    if (!currentSpecial) return

    setItemId(currentSpecial.id)

    setEndsAt(
      currentDeadline
        ? toLocalInputValue(currentDeadline)
        : ''
    )

    setActionError('')
    setSuccessMessage('')
  }

  // Show loading state.
  if (loading) {
    return <Loading />
  }

  // Show Firestore subscription errors.
  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    )
  }

  return (
    <div className="card special-manager">

      <h3>Manage Daily Special</h3>

      <p className="muted">
        Select today's featured food and configure
        when its countdown ends.
      </p>

      {/* Display error messages. */}
      {actionError && (
        <p className="field-error" role="alert">
          {actionError}
        </p>
      )}

      {/* Display success messages. */}
      {successMessage && (
        <p
          className="special-success"
          role="status"
        >
          {successMessage}
        </p>
      )}

      {/* Display the currently configured special. */}
      <div className="current-special">

        <h4>Current Daily Special</h4>

        {currentSpecial ? (
          <>

            <p className="cart-name">
              {currentSpecial.name}
            </p>

            <p className="price">
              RM {Number(currentSpecial.price).toFixed(2)}
            </p>

            {currentDeadline ? (
              <p className="muted">
                Ends: {currentDeadline.toLocaleString()}
              </p>
            ) : (
              <p className="muted">
                No countdown deadline configured.
              </p>
            )}

            <div className="special-actions">

              <button
                type="button"
                className="btn btn-small"
                disabled={busy}
                onClick={handleEdit}
              >
                Edit special
              </button>

              <button
                type="button"
                className="btn btn-small special-clear"
                disabled={busy}
                onClick={handleClear}
              >
                Clear special
              </button>

            </div>

          </>
        ) : (
          <p className="muted">
            No Daily Special is currently configured.
          </p>
        )}

      </div>

      <hr />

      {/* Daily Special configuration form. */}
      <form
        className="form"
        onSubmit={handleSave}
      >

        <label>

          Select today's special

          <select
            value={itemId}
            onChange={(event) =>
              setItemId(event.target.value)
            }
            disabled={busy}
            required
          >

            <option value="">
              Select a menu item
            </option>

            {availableItems.map((item) => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.name} — RM {Number(item.price).toFixed(2)}
              </option>
            ))}

          </select>

        </label>

        {availableItems.length === 0 && (
          <p className="muted">
            Add an available menu item before
            configuring a Daily Special.
          </p>
        )}

        <label>

          Special end date and time

          <input
            type="datetime-local"
            value={endsAt}
            onChange={(event) =>
              setEndsAt(event.target.value)
            }
            disabled={busy}
            required
          />

        </label>

        <p className="muted">
          The countdown uses your local date and time.
        </p>

        <button
          type="submit"
          className="btn"
          disabled={
            busy ||
            !itemId ||
            !endsAt ||
            availableItems.length === 0
          }
        >
          {busy
            ? 'Please wait...'
            : 'Save Daily Special'}
        </button>

      </form>

    </div>
  )
}
