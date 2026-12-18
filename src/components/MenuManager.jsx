
import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'

import {
  subscribeToMenu,
  addMenuItem,
  deleteMenuItem,
} from '../services/vendors.js'

// 2417591: Opening Hours and Sold Out feature.
import { setItemSoldOut } from '../features/opening-hours/openingHours.js'
import { isSoldOut } from '../features/opening-hours/openingHoursLogic.js'

import { Loading, ErrorMessage } from './Status.jsx'

// Initial values for the new menu item form.
const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: 'Main',
  photoUrl: '',
}

// Allow vendors to manage their own restaurant menu.
export default function MenuManager({ vendorId }) {

  // Subscribe to the restaurant's menu in real time.
  const {
    data: menu,
    loading,
    error,
  } = useSubscription(
    subscribeToMenu,
    [vendorId],
    []
  )

  // Store the new menu item form values.
  const [form, setForm] = useState({ ...EMPTY_FORM })

  // Track submission and action states.
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  // Update an individual form field.
  function handleChange(event) {

    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Add a new food item to Firestore.
  async function handleAddItem(event) {

    event.preventDefault()

    setActionError('')

    const name = form.name.trim()
    const price = Number(form.price)

    // Validate the food name.
    if (!name) {
      setActionError('Please enter a food name.')
      return
    }

    // Validate the food price.
    if (!Number.isFinite(price) || price <= 0) {
      setActionError('Price must be greater than zero.')
      return
    }

    setBusy(true)

    try {

      // Save the new menu item.
      await addMenuItem(vendorId, {
        name,
        description: form.description.trim(),
        price,
        category: form.category,
        photoUrl: form.photoUrl.trim(),
      })

      // Reset the form after successful submission.
      setForm({ ...EMPTY_FORM })

    } catch (err) {

      setActionError(
        `Could not add menu item: ${err.message}`
      )

    } finally {

      setBusy(false)

    }
  }

  // Change whether a menu item is available.
  async function handleAvailability(item) {

    setBusy(true)
    setActionError('')

    try {

      await setItemSoldOut(
        vendorId,
        item.id,
        !isSoldOut(item)
      )

    } catch (err) {

      setActionError(
        `Could not update availability: ${err.message}`
      )

    } finally {

      setBusy(false)

    }
  }

  // Delete a menu item.
  async function handleDelete(item) {

    // Ask for confirmation before deleting the item.
    const confirmed = window.confirm(
      `Delete "${item.name}" from your menu?`
    )

    if (!confirmed) return

    setBusy(true)
    setActionError('')

    try {

      await deleteMenuItem(vendorId, item.id)

    } catch (err) {

      setActionError(
        `Could not delete menu item: ${err.message}`
      )

    } finally {

      setBusy(false)

    }
  }

  // Display loading state.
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

  return (
    <div className="card">

      <h3>
        Manage menu ({menu.length})
      </h3>

      {/* Display errors from menu operations. */}
      {actionError && (
        <p className="field-error" role="alert">
          {actionError}
        </p>
      )}

      {/* Form for adding a new food item. */}
      <form
        className="form"
        onSubmit={handleAddItem}
      >

        <h4>Add a new menu item</h4>

        <label>
          Food name

          <input
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Chicken Chop"
            required
          />
        </label>

        <label>
          Description

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the food"
            rows={3}
          />
        </label>

        <label>
          Price (RM)

          <input
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            placeholder="10.00"
            required
          />
        </label>

        <label>
          Category

          <input
            name="category"
            type="text"
            value={form.category}
            onChange={handleChange}
            placeholder="e.g. Main, Drink, Snack"
            required
          />
        </label>

        <label>
          Photo URL (optional)

          <input
            name="photoUrl"
            type="url"
            value={form.photoUrl}
            onChange={handleChange}
            placeholder="https://example.com/food.jpg"
          />
        </label>

        <button
          type="submit"
          className="btn"
          disabled={busy}
        >
          {busy ? 'Please wait...' : 'Add item'}
        </button>

      </form>

      <hr />

      {/* Display the current restaurant menu. */}
      <h4>Current menu</h4>

      {menu.length === 0 && (
        <p className="muted">
          Your restaurant has no menu items yet.
        </p>
      )}

      <ul className="cart-list">

        {menu.map((item) => (
          <li
            key={item.id}
            className="cart-line"
          >

            <div>

              <p className="cart-name">
                {item.name}
              </p>

              <p className="muted">
                {item.category}
              </p>

              <p className="price">
                RM {Number(item.price).toFixed(2)}
              </p>

              <p className="tag">
                {isSoldOut(item)
                  ? 'Sold out'
                  : 'Available'}
              </p>

            </div>

            <div className="menu-actions">

              {/* Change the availability of the food. */}
              <button
                type="button"
                className="btn btn-small"
                disabled={busy}
                onClick={() => handleAvailability(item)}
              >
                {isSoldOut(item)
                  ? 'Mark available'
                  : 'Mark sold out'}
              </button>

              {/* Delete the food from the menu. */}
              <button
                type="button"
                className="btn btn-small"
                disabled={busy}
                onClick={() => handleDelete(item)}
              >
                Delete
              </button>

            </div>

          </li>
        ))}

      </ul>

    </div>
  )
}
