// WEEK 8 B2: Pure checkout validation function.
// Separated from CheckoutForm so it can be tested independently.

export function validateCheckout(values) {

  const errors = {}

  // Name must contain at least 3 characters.
  if (values.name.trim().length < 3) {
    errors.name = 'Enter your name (at least 3 characters).'
  }

  // Mahallah must be selected.
  if (!values.mahallah) {
    errors.mahallah = 'Please select your mahallah.'
  }

  // Pickup time must be between 07:00 and 22:00.
  if (
    !values.pickupTime ||
    values.pickupTime < '07:00' ||
    values.pickupTime > '22:00'
  ) {
    errors.pickupTime =
      'Choose a pickup time between 07:00 and 22:00.'
  }

  return errors
}