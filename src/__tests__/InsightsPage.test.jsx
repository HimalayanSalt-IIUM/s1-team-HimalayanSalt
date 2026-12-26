// Feature: Vendor Insights · 2411761
// Tests for the insights page. The live hook is replaced by a mock.

import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'

vi.mock('../hooks/useAuth.js', () => ({
  useAuth: () => ({ user: { uid: 'owner-1' } }),
}))

vi.mock('../features/vendor-insights/useVendorInsights.js', () => ({
  useVendorInsights: vi.fn(),
}))

import { useVendorInsights } from '../features/vendor-insights/useVendorInsights.js'
import InsightsPage from '../features/vendor-insights/InsightsPage.jsx'

// Show the page with whatever the hook returns.
function showPage({ orders = [], loading = false, error = null } = {}) {
  useVendorInsights.mockReturnValue({ orders, loading, error })

  render(
    <MemoryRouter>
      <InsightsPage />
    </MemoryRouter>
  )
}

// createdAt null means "just placed", so it counts in every period.
const order = (total, items, pickupTime) => ({
  total,
  items,
  pickupTime,
  createdAt: null,
})

describe('InsightsPage', () => {
  it('shows the summary, best sellers and busy hours', () => {
    showPage({
      orders: [
        order(
          19,
          [{ itemId: 'pc-1', name: 'Iced Spanish Latte', price: 9.5, qty: 2 }],
          '12:30'
        ),
        order(
          6.5,
          [{ itemId: 'pc-2', name: 'Americano', price: 6.5, qty: 1 }],
          '09:00'
        ),
      ],
    })

    expect(screen.getByText('RM 25.50')).toBeInTheDocument()
    expect(screen.getByText('Iced Spanish Latte')).toBeInTheDocument()
    expect(screen.getByText('2 sold')).toBeInTheDocument()
    expect(screen.getByText('12 pm')).toBeInTheDocument()
    expect(screen.getByText('9 am')).toBeInTheDocument()
  })

  it('rounds sales to two decimals', () => {
    showPage({
      orders: [order(0.1, [], '12:00'), order(0.2, [], '12:00')],
    })

    expect(screen.getByText('RM 0.30')).toBeInTheDocument()
  })

  it('starts on All time and switches period', async () => {
    showPage({ orders: [order(5, [], '12:00')] })

    const allTime = screen.getByRole('button', { name: 'All time' })
    const today = screen.getByRole('button', { name: 'Today' })

    expect(allTime).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(today)

    expect(today).toHaveAttribute('aria-pressed', 'true')
    expect(allTime).toHaveAttribute('aria-pressed', 'false')
  })

  it('shows an empty message when there are no orders', () => {
    showPage({ orders: [] })

    expect(screen.getByText('No orders in this period.')).toBeInTheDocument()
  })

  it('shows the error message from Firestore', () => {
    showPage({ error: 'Missing or insufficient permissions.' })

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not load insights: Missing or insufficient permissions.'
    )
  })
})

describe('InsightsPage offline', () => {
  afterEach(() => vi.restoreAllMocks())

  it('shows no offline message when online', () => {
    showPage({ orders: [order(5, [], '12:00')] })

    expect(screen.queryByText(/You are offline/)).not.toBeInTheDocument()
  })

  it('shows the message and keeps the numbers when the connection drops', () => {
    showPage({ orders: [order(5, [], '12:00')] })

    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    act(() => window.dispatchEvent(new Event('offline')))

    expect(screen.getByRole('status')).toHaveTextContent('You are offline')
    expect(screen.getByText('RM 5.00')).toBeInTheDocument()
  })
})