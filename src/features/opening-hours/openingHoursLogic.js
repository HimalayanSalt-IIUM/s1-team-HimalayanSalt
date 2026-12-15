// Feature: opening hours and sold out · 2417591
// Pure helper functions (no Firebase, no React).

// Turn "7:00 am", "7pm", "07:30" or "19:00" into minutes since midnight.
export function parseTime(text) {
  const match = String(text ?? '')
    .trim()
    .toLowerCase()
    .match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/)

  if (!match) return null

  let hours = Number(match[1])
  const minutes = match[2] === undefined ? 0 : Number(match[2])
  const period = match[3]

  if (minutes > 59) return null

  if (period) {
    if (hours < 1 || hours > 12) return null
    if (period === 'am' && hours === 12) hours = 0
    if (period === 'pm' && hours !== 12) hours += 12
  } else if (hours > 23) {
    return null
  }

  return hours * 60 + minutes
}

// Minutes since midnight -> "7:00 am".
export function formatTime(totalMinutes) {
  const hours24 = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60
  const period = hours24 >= 12 ? 'pm' : 'am'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12

  return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`
}

// Minutes since midnight -> "07:00" (for <input type="time">).
export function toTimeInput(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

// "7:00 am - 10:00 pm" -> { open, close }. Returns null for free text.
export function parseOpenHours(text) {
  const parts = String(text ?? '')
    .split(/\s*(?:-|–|—|to)\s*/i)
    .map((part) => part.trim())

  if (parts.length !== 2) return null

  const open = parseTime(parts[0])
  const close = parseTime(parts[1])

  if (open === null || close === null) return null

  return { open, close }
}

// ('07:00', '22:00') -> "7:00 am - 10:00 pm"
export function buildOpenHours(openTime, closeTime) {
  return `${formatTime(parseTime(openTime))} - ${formatTime(parseTime(closeTime))}`
}

// Check the two time inputs from the vendor's form.
export function validateOpenHours(openTime, closeTime) {
  const errors = {}

  if (parseTime(openTime) === null) {
    errors.open = 'Choose an opening time.'
  }

  if (parseTime(closeTime) === null) {
    errors.close = 'Choose a closing time.'
  }

  if (
    !errors.open &&
    !errors.close &&
    parseTime(openTime) === parseTime(closeTime)
  ) {
    errors.close = 'Closing time must be different from opening time.'
  }

  return { valid: Object.keys(errors).length === 0, errors }
}

// Is "now" inside the hours? Also works for shops closing after midnight.
export function isWithinHours({ open, close }, now = new Date()) {
  const current = now.getHours() * 60 + now.getMinutes()

  if (open === close) return true
  if (open < close) return current >= open && current < close

  return current >= open || current < close
}

// The status students see: needs the vendor's switch ON and the time within hours.
export function getShopStatus(vendor, now = new Date()) {
  const hours = parseOpenHours(vendor?.openHours)

  if (!vendor?.isOpen) {
    return {
      state: 'closed',
      reason: 'switched-off',
      label: 'Closed',
      detail: 'The shop is not taking orders right now.',
    }
  }

  // Free text we cannot read: trust the vendor's switch.
  if (!hours) {
    return {
      state: 'open',
      reason: 'switch-only',
      label: 'Open now',
      detail: vendor?.openHours ? `Hours: ${vendor.openHours}` : '',
    }
  }

  if (isWithinHours(hours, now)) {
    return {
      state: 'open',
      reason: 'within-hours',
      label: 'Open now',
      detail: `Closes at ${formatTime(hours.close)}`,
    }
  }

  return {
    state: 'closed',
    reason: 'outside-hours',
    label: 'Closed',
    detail: `Opens at ${formatTime(hours.open)}`,
  }
}

// Sold out when soldOut is true. Old items with available:false also count.
export function isSoldOut(item) {
  return item?.soldOut === true || item?.available === false
}

// Always write both fields together so the cart and Daily Special keep working.
export function soldOutFields(soldOut) {
  return { soldOut, available: !soldOut }
}