// Feature: Vendor Insights · 2411761
// Tests for the pure insight functions (no Firebase).

import { describe, it, expect } from 'vitest'
import {
  PERIODS,
  filterByPeriod,
  summarizeOrders,
  getBestSellers,
  getBusyHours,
  formatHour,
} from '../features/vendor-insights/insightsLogic.js'

// Local time: 15 Dec 2026, 2:00 pm
const NOW = new Date(2026, 11, 15, 14, 0)

// Pretend to be a Firestore Timestamp.
const at = (date) => ({ toMillis: () => date.getTime() })

// Build a test order with sensible defaults.
const order = (createdAt, extra = {}) => ({
  items: [],
  total: 0,
  pickupTime: '12:00',
  createdAt,
  ...extra,
})

describe('filterByPeriod', () => {
  const todayMorning = order(at(new Date(2026, 11, 15, 8, 0)))
  const sixDaysAgo = order(at(new Date(2026, 11, 9, 0, 30)))
  const sevenDaysAgo = order(at(new Date(2026, 11, 8, 23, 59)))
  const pending = order(null)
  const all = [todayMorning, sixDaysAgo, sevenDaysAgo, pending]

  it('lists the three periods in order', () => {
    expect(PERIODS.map((p) => p.id)).toEqual(['today', 'week', 'all'])
  })

  it('today keeps orders from local midnight onwards', () => {
    expect(filterByPeriod(all, 'today', NOW)).toEqual([todayMorning, pending])
  })

  it('week keeps today plus the previous 6 days', () => {
    expect(filterByPeriod(all, 'week', NOW)).toEqual([
      todayMorning,
      sixDaysAgo,
      pending,
    ])
  })

  it('all keeps everything', () => {
    expect(filterByPeriod(all, 'all', NOW)).toEqual(all)
  })

  it('counts an order without createdAt as now', () => {
    expect(filterByPeriod([pending], 'today', NOW)).toEqual([pending])
  })
})

describe('summarizeOrders', () => {
  it('adds up orders, sales and items sold', () => {
    const orders = [
      order(null, {
        total: 19,
        items: [{ itemId: 'a', name: 'A', price: 9.5, qty: 2 }],
      }),
      order(null, {
        total: 6.5,
        items: [{ itemId: 'b', name: 'B', price: 6.5, qty: 1 }],
      }),
    ]

    expect(summarizeOrders(orders)).toEqual({
      orderCount: 2,
      sales: 25.5,
      itemsSold: 3,
    })
  })

  it('returns zeros for no orders', () => {
    expect(summarizeOrders([])).toEqual({
      orderCount: 0,
      sales: 0,
      itemsSold: 0,
    })
  })

  it('does not crash on an order missing items or total', () => {
    const broken = [
      { pickupTime: '12:00', createdAt: null },
      { total: '5', items: [{ itemId: 'a', name: 'A', price: 5, qty: 1 }], createdAt: null },
    ]

    expect(summarizeOrders(broken)).toEqual({
      orderCount: 2,
      sales: 5,
      itemsSold: 1,
    })
  })
})


// Build one line of an order.
const line = (itemId, name, price, qty) => ({ itemId, name, price, qty })

describe('getBestSellers', () => {
  const orders = [
    order(null, {
      items: [
        line('latte', 'Iced Spanish Latte', 9.5, 2),
        line('pizza', 'Beef Pepperoni Pizza', 22.9, 1),
      ],
    }),
    order(null, {
      items: [
        line('latte', 'Iced Spanish Latte', 10, 1),
        line('chop', 'Grilled Chicken Chop', 16.9, 3),
      ],
    }),
  ]

  it('ranks by quantity, then by name', () => {
    expect(getBestSellers(orders).map((i) => i.itemId)).toEqual([
      'chop',
      'latte',
      'pizza',
    ])
  })

  it('adds sales using the price stored on each order', () => {
    const latte = getBestSellers(orders).find((i) => i.itemId === 'latte')

    expect(latte).toEqual({
      itemId: 'latte',
      name: 'Iced Spanish Latte',
      qty: 3,
      sales: 29,
    })
  })

  it('keeps only the top 5 by default', () => {
    const many = [
      order(null, {
        items: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => line(id, id, 1, 1)),
      }),
    ]

    expect(getBestSellers(many)).toHaveLength(5)
  })

  it('does not crash on an order missing items', () => {
    const broken = [
      { pickupTime: '12:00', createdAt: null },
      order(null, { items: [line('a', 'A', 5, 1)] }),
    ]

    expect(getBestSellers(broken)).toEqual([
      { itemId: 'a', name: 'A', qty: 1, sales: 5 },
    ])
  })
})

describe('getBusyHours', () => {
  it('groups orders by pickup hour, earliest first', () => {
    const orders = ['13:45', '12:00', '12:59', '09:15'].map((t) =>
      order(null, { pickupTime: t })
    )

    expect(getBusyHours(orders)).toEqual([
      { hour: 9, count: 1 },
      { hour: 12, count: 2 },
      { hour: 13, count: 1 },
    ])
  })

  it('skips missing or malformed pickup times', () => {
    const orders = [undefined, '', 'soon', '25:00', '12:30'].map((t) =>
      order(null, { pickupTime: t })
    )

    expect(getBusyHours(orders)).toEqual([{ hour: 12, count: 1 }])
  })
})

describe('formatHour', () => {
  it('shows 12-hour labels', () => {
    expect([0, 9, 12, 13, 23].map(formatHour)).toEqual([
      '12 am',
      '9 am',
      '12 pm',
      '1 pm',
      '11 pm',
    ])
  })
})