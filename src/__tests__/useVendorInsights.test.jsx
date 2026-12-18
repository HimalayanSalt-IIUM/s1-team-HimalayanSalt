// Feature: Vendor Insights · 2411761
// Tests for the live orders hook. Firestore is replaced by a mock.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

vi.mock('../services/orders.js', () => ({
  subscribeToVendorOrders: vi.fn(),
}))

import { subscribeToVendorOrders } from '../services/orders.js'
import { useVendorInsights } from '../features/vendor-insights/useVendorInsights.js'

// The callbacks the hook gives to Firestore, so tests can call them.
let sendData
let sendError
let unsubscribe

beforeEach(() => {
  vi.clearAllMocks()
  unsubscribe = vi.fn()

  subscribeToVendorOrders.mockImplementation((uid, onData, onError) => {
    sendData = onData
    sendError = onError
    return unsubscribe
  })
})

describe('useVendorInsights', () => {
  it('starts loading and subscribes with the owner uid', () => {
    const { result } = renderHook(() => useVendorInsights('owner-1'))

    expect(result.current.loading).toBe(true)
    expect(result.current.orders).toEqual([])
    expect(subscribeToVendorOrders.mock.calls[0][0]).toBe('owner-1')
  })

  it('returns orders when Firestore sends them', () => {
    const { result } = renderHook(() => useVendorInsights('owner-1'))

    act(() => sendData([{ id: 'o1' }]))

    expect(result.current).toEqual({
      orders: [{ id: 'o1' }],
      loading: false,
      error: null,
    })
  })

  it('returns the error message when Firestore refuses', () => {
    const { result } = renderHook(() => useVendorInsights('owner-1'))

    act(() => sendError(new Error('Missing or insufficient permissions.')))

    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBe('Missing or insufficient permissions.')
  })

  it('unsubscribes on unmount', () => {
    const { unmount } = renderHook(() => useVendorInsights('owner-1'))

    unmount()

    expect(unsubscribe).toHaveBeenCalledTimes(1)
  })

  it('does not subscribe without a uid', () => {
    renderHook(() => useVendorInsights(undefined))

    expect(subscribeToVendorOrders).not.toHaveBeenCalled()
  })
})