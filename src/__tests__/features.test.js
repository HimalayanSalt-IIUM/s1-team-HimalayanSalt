import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from 'vitest'

import { getDailySpecialCountdown } from '../features.js'

describe('Daily Special countdown', () => {

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-09T12:00:00'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('formats 2 hours and 5 minutes correctly', () => {
    const now = Date.now()
    const end = now + (2 * 60 * 60 + 5 * 60) * 1000

    const result = getDailySpecialCountdown(end, now)

    expect(result.remaining).toBe(7500)
    expect(result.formatted).toBe('02:05:00')
    expect(result.expired).toBe(false)
  })

  it('formats a countdown with less than one minute remaining', () => {
    const now = Date.now()
    const end = now + 45000

    const result = getDailySpecialCountdown(end, now)

    expect(result.remaining).toBe(45)
    expect(result.formatted).toBe('00:00:45')
    expect(result.expired).toBe(false)
  })

  it('returns an expired countdown when the deadline has passed', () => {
    const now = Date.now()
    const end = now - 60000

    const result = getDailySpecialCountdown(end, now)

    expect(result.remaining).toBe(0)
    expect(result.formatted).toBe('00:00:00')
    expect(result.expired).toBe(true)
  })

})