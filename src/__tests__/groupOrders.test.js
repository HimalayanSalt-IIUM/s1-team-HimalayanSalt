
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import { describe, it, expect } from 'vitest'

import {
  calculateItemTotalCents,
  calculateItemTotal,
  calculateMemberSubtotal,
  calculateGroupTotal,
  getMemberBreakdown,
  calculateTotalQuantity,
  formatCurrency,
} from '../features/group-orders/groupOrdersUtils.js'


// SAMPLE TEST DATA

const members = [
  { uid: 'student-1', displayName: 'Majdi' },
  { uid: 'student-2', displayName: 'Aniq' },
  { uid: 'student-3', displayName: 'Izzat' },
]

const items = [
  {
    memberUid: 'student-1',
    menuItemId: 'chicken-chop',
    name: 'Chicken Chop',
    price: 15.90,
    qty: 2,
  },
  {
    memberUid: 'student-2',
    menuItemId: 'fried-rice',
    name: 'Fried Rice',
    price: 8.50,
    qty: 1,
  },
  {
    memberUid: 'student-1',
    menuItemId: 'iced-tea',
    name: 'Iced Tea',
    price: 3.50,
    qty: 1,
  },
]


// ITEM TOTAL TESTS

describe('Group Orders: Item total', () => {

  it('calculates item total in cents', () => {
    expect(calculateItemTotalCents(items[0]))
      .toBe(3180)
  })

  it('calculates item total in RM', () => {
    expect(calculateItemTotal(items[0]))
      .toBe(31.80)
  })

  it('handles decimal prices correctly', () => {
    expect(
      calculateItemTotal({ price: 0.10, qty: 3 })
    ).toBe(0.30)
  })

  it('rejects negative prices', () => {
    expect(() =>
      calculateItemTotal({ price: -5, qty: 1 })
    ).toThrow('Invalid cart item.')
  })

  it('rejects zero quantity', () => {
    expect(() =>
      calculateItemTotal({ price: 5, qty: 0 })
    ).toThrow('Invalid cart item.')
  })

  it('rejects fractional quantity', () => {
    expect(() =>
      calculateItemTotal({ price: 5, qty: 1.5 })
    ).toThrow('Invalid cart item.')
  })

  it('rejects non-numeric prices', () => {
    expect(() =>
      calculateItemTotal({ price: '5.00', qty: 1 })
    ).toThrow('Invalid cart item.')
  })

  it('rejects invalid item data', () => {
    expect(() =>
      calculateItemTotal(null)
    ).toThrow('Invalid cart item.')
  })
})


// MEMBER SUBTOTAL TESTS

describe('Group Orders: Member subtotal', () => {

  it('calculates the first member subtotal', () => {
    expect(
      calculateMemberSubtotal(items, 'student-1')
    ).toBe(35.30)
  })

  it('calculates the second member subtotal', () => {
    expect(
      calculateMemberSubtotal(items, 'student-2')
    ).toBe(8.50)
  })

  it('returns zero for a member without items', () => {
    expect(
      calculateMemberSubtotal(items, 'student-3')
    ).toBe(0)
  })

  it('returns zero for an empty cart', () => {
    expect(
      calculateMemberSubtotal([], 'student-1')
    ).toBe(0)
  })
})


// GROUP TOTAL TESTS

describe('Group Orders: Group total', () => {

  it('calculates the combined group total', () => {
    expect(calculateGroupTotal(items))
      .toBe(43.80)
  })

  it('returns zero for an empty group cart', () => {
    expect(calculateGroupTotal([]))
      .toBe(0)
  })

  it('calculates the total food quantity', () => {
    expect(calculateTotalQuantity(items))
      .toBe(4)
  })

  it('returns zero quantity for an empty cart', () => {
    expect(calculateTotalQuantity([]))
      .toBe(0)
  })
})


// MEMBER BREAKDOWN TESTS

describe('Group Orders: Member breakdown', () => {

  it('includes every group member', () => {
    const breakdown = getMemberBreakdown(
      members, items
    )

    expect(breakdown).toHaveLength(3)
  })

  it('returns the correct member subtotal', () => {
    const breakdown = getMemberBreakdown(
      members, items
    )

    expect(breakdown[0].subtotal).toBe(35.30)
    expect(breakdown[1].subtotal).toBe(8.50)
    expect(breakdown[2].subtotal).toBe(0)
  })

  it('returns the correct member quantity', () => {
    const breakdown = getMemberBreakdown(
      members, items
    )

    expect(breakdown[0].totalQuantity).toBe(3)
    expect(breakdown[1].totalQuantity).toBe(1)
    expect(breakdown[2].totalQuantity).toBe(0)
  })

  it('only includes items belonging to each member', () => {
    const breakdown = getMemberBreakdown(
      members, items
    )

    expect(breakdown[0].items).toHaveLength(2)
    expect(breakdown[1].items).toHaveLength(1)
    expect(breakdown[2].items).toHaveLength(0)
  })

  it('matches the combined group total', () => {
    const breakdown = getMemberBreakdown(
      members, items
    )

    const total = breakdown.reduce(
      (sum, member) => sum + member.subtotal,
      0
    )

    expect(total).toBeCloseTo(
      calculateGroupTotal(items),
      2
    )
  })
})


// CURRENCY FORMATTING TESTS

describe('Group Orders: Currency formatting', () => {

  it('formats prices in Malaysian Ringgit', () => {
    expect(formatCurrency(15.9))
      .toBe('RM15.90')
  })

  it('formats zero correctly', () => {
    expect(formatCurrency(0))
      .toBe('RM0.00')
  })

  it('formats whole numbers with two decimal places', () => {
    expect(formatCurrency(20))
      .toBe('RM20.00')
  })
})
