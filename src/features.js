// Calculate and format the remaining Daily Special time.
export function getDailySpecialCountdown(endMilliseconds, now) {

  // Calculate the remaining seconds.
  const remaining = Math.max(
    0,
    Math.ceil((endMilliseconds - now) / 1000)
  )

  // Convert seconds into HH:MM:SS.
  const hours = Math.floor(remaining / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)
  const seconds = remaining % 60

  const formatted = [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, '0'))
    .join(':')

  return {
    remaining,
    formatted,
    expired: remaining === 0
  }
}