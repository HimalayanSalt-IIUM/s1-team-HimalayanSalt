// Feature: Vendor Insights · 2411761
// Pure helper functions (no Firebase), so they are easy to test.

// The periods a vendor can choose on the insights page.
export const PERIODS = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'Last 7 days' },
    { id: 'all', label: 'All time' },
]

// Keep only the orders placed in the chosen period.
// "today" starts at local midnight.
// "week" is today plus the previous 6 days.
export function filterByPeriod(orders, period, now = new Date()) {
    if (period === 'all') return orders

    const daysBack = period === 'week' ? 6 : 0

    // Local midnight, daysBack days before now.
    const start = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - daysBack
    ).getTime()

    return orders.filter((order) => {
        // A just-placed order may not have its server time yet:
        // treat it as placed now.
        const placedAt = order.createdAt?.toMillis?.() ?? now.getTime()

        return placedAt >= start
    })
}

// Count the orders, add up the sales and the items sold.
export function summarizeOrders(orders) {
    let sales = 0
    let itemsSold = 0

    for (const order of orders) {
        // Guard against old or broken orders with no total or items.
        sales += Number(order.total) || 0

        for (const item of order.items ?? []) {
            itemsSold += item.qty
        }
    }

    return { orderCount: orders.length, sales, itemsSold }
}


// The items sold the most, with how much each one earned.
// Ties in quantity are listed alphabetically.
export function getBestSellers(orders, limit = 5) {
  const byItem = new Map()

  for (const order of orders) {
    for (const item of order.items ?? []) {
      const current = byItem.get(item.itemId) ?? {
        itemId: item.itemId,
        name: item.name,
        qty: 0,
        sales: 0,
      }

      // Use the price stored on the order, because the
      // menu price may have changed since.
      current.qty += item.qty
      current.sales += item.price * item.qty

      byItem.set(item.itemId, current)
    }
  }

  return [...byItem.values()]
    .sort((a, b) => b.qty - a.qty || a.name.localeCompare(b.name))
    .slice(0, limit)
}

// A valid pickup time looks like "09:30" or "23:05".
const PICKUP_TIME = /^([01]\d|2[0-3]):[0-5]\d$/

// Count orders for each pickup hour, earliest hour first.
// Orders without a valid pickup time are skipped.
export function getBusyHours(orders) {
  const counts = new Map()

  for (const order of orders) {
    if (typeof order.pickupTime !== 'string') continue
    if (!PICKUP_TIME.test(order.pickupTime)) continue

    const hour = Number(order.pickupTime.slice(0, 2))

    counts.set(hour, (counts.get(hour) ?? 0) + 1)
  }

  return [...counts.entries()]
    .map(([hour, count]) => ({ hour, count }))
    .sort((a, b) => a.hour - b.hour)
}

// Turn 0-23 into a 12-hour label such as "9 am" or "1 pm".
export function formatHour(hour) {
  const suffix = hour < 12 ? 'am' : 'pm'
  const twelveHour = hour % 12 === 0 ? 12 : hour % 12

  return `${twelveHour} ${suffix}`
}