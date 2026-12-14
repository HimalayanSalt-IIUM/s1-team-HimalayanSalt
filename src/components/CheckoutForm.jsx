import { useState } from 'react'
import { validateCheckout } from '../validation.js'

const MAHALLAHS = [
  'Ali',
  'Aminah',
  'Faruq',
  'Asiah',
  'Bilal',
  'Hafsa',
  'Uthman',
  'Zubair'
]

// CheckoutForm collects and validates order information.
// WEEK 8 B2: Validation logic is now in validation.js.
function CheckoutForm({
  defaultName = '',
  onPlaceOrder,
  busy = false
}) {

  // Store form input values.
  const [values, setValues] = useState({
    name: defaultName,
    mahallah: '',
    pickupTime: ''
  })

  // Store form validation errors.
  const [errors, setErrors] = useState({})

  // Update input values when the user types.
  function handleChange(event) {
    const { name, value } = event.target

    setValues((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  // Validate and submit the form.
  function handleSubmit(event) {
    event.preventDefault()

    // Do not submit while an order is being saved.
    if (busy) return

    // WEEK 8 B2: Use the extracted pure validation function.
    const found = validateCheckout(values)

    setErrors(found)

    // Submit only when all fields are valid.
    if (Object.keys(found).length === 0) {
      onPlaceOrder(values)
    }
  }

  return (
    <form
      className="card form"
      onSubmit={handleSubmit}
      noValidate
    >

      <h3>Checkout</h3>

      {/* Name field */}
      <label htmlFor="name">Name</label>

      <input
        id="name"
        name="name"
        value={values.name}
        onChange={handleChange}
        placeholder="Enter your name"
        disabled={busy}
      />

      {errors.name && (
        <p className="field-error">
          {errors.name}
        </p>
      )}

      {/* Mahallah field */}
      <label htmlFor="mahallah">Mahallah</label>

      <select
        id="mahallah"
        name="mahallah"
        value={values.mahallah}
        onChange={handleChange}
        disabled={busy}
      >
        <option value="">Select...</option>

        {MAHALLAHS.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      {errors.mahallah && (
        <p className="field-error">
          {errors.mahallah}
        </p>
      )}

      {/* Pickup time field */}
      <label htmlFor="pickupTime">
        Pickup time
      </label>

      <input
        id="pickupTime"
        name="pickupTime"
        type="time"
        value={values.pickupTime}
        onChange={handleChange}
        disabled={busy}
      />

      {errors.pickupTime && (
        <p className="field-error">
          {errors.pickupTime}
        </p>
      )}

      {/* Submit the order to Firestore. */}
      <button
        type="submit"
        className="btn"
        disabled={busy}
      >
        {busy ? 'Placing order...' : 'Place order'}
      </button>

    </form>
  )
}

export default CheckoutForm