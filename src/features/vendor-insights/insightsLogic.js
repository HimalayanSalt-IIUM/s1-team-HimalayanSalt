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