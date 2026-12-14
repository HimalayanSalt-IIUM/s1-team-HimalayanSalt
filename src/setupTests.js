// WEEK 8 B2: Shared setup for automated tests.

// Add DOM matchers such as toBeInTheDocument()
// and toBeDisabled() to Vitest assertions.
import '@testing-library/jest-dom/vitest'

import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Reset the testing environment after every test.
afterEach(() => {

  // Remove React components rendered during the test.
  cleanup()

  // Clear browser storage to prevent tests
  // from affecting one another.
  localStorage.clear()

})