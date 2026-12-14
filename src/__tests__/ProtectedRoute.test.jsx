import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'

import ProtectedRoute from '../components/ProtectedRoute.jsx'
import { useAuth } from '../hooks/useAuth.js'

// WEEK 8 B2:
// Mock the authentication hook so tests do not connect to Firebase.
vi.mock('../hooks/useAuth.js', () => ({
  useAuth: vi.fn(),
}))

// Create a temporary router for testing protected pages.
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>

        {/* Public login page. */}
        <Route
          path="/login"
          element={<p>Login page</p>}
        />

        {/* Protected orders page. */}
        <Route element={<ProtectedRoute />}>

          <Route
            path="/orders"
            element={<p>Orders page</p>}
          />

        </Route>

      </Routes>
    </MemoryRouter>
  )
}

// WEEK 8 B2: Authentication route protection tests.
describe('ProtectedRoute', () => {

  // Test 1: Guests must be redirected to the Login page.
  it('sends a guest to the login page', () => {

    useAuth.mockReturnValue({
      user: null,
      loading: false,
    })

    renderAt('/orders')

    expect(
      screen.getByText('Login page')
    ).toBeInTheDocument()
  })

  // Test 2: Authenticated users can access protected pages.
  it('shows the page to a signed-in user', () => {

    useAuth.mockReturnValue({
      user: { uid: 'u1' },
      loading: false,
    })

    renderAt('/orders')

    expect(
      screen.getByText('Orders page')
    ).toBeInTheDocument()
  })
})