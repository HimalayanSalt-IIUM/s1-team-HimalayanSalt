import { describe, it, expect } from 'vitest'
import { validateCheckout } from '../validation.js'

// WEEK 8 B2: Unit tests for checkout validation.
describe('validateCheckout', () => {

  // Test 1: Accept valid checkout information.
  it('accepts a complete, valid order', () => {

    const values = {
      name: 'Aisyah',
      mahallah: 'Aminah',
      pickupTime: '12:30',
    }

    expect(validateCheckout(values)).toEqual({})
  })

  // Test 2: Report all missing required fields.
  it('reports every missing field', () => {

    const values = {
      name: '',
      mahallah: '',
      pickupTime: '',
    }

    const errors = validateCheckout(values)

    expect(Object.keys(errors)).toEqual([
      'name',
      'mahallah',
      'pickupTime',
    ])
  })

  // WEEK 8 TODO 2:
  // Test 3: Reject pickup times outside opening hours.
  it('rejects a pickup time outside opening hours', () => {

    const values = {
      name: 'Aisyah',
      mahallah: 'Aminah',
      pickupTime: '23:15',
    }

    const errors = validateCheckout(values)

    expect(errors.pickupTime).toMatch(/between/)
  })
})