
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185


// =========================================
// PRICE CALCULATION
// =========================================

// Calculate a cart item's total in cents.
export function calculateItemTotalCents(item) {

  if (
    !Number.isFinite(item?.price) ||
    item.price < 0 ||
    !Number.isInteger(item.qty) ||
    item.qty < 1
  ) {
    throw new Error('Invalid cart item.')
  }

  const priceCents = Math.round(item.price * 100)

  return priceCents * item.qty
}


// Calculate a cart item's total in RM.
export function calculateItemTotal(item) {

  return calculateItemTotalCents(item) / 100
}


// =========================================
// INDIVIDUAL SUBTOTAL
// =========================================

// Calculate how much a specific member needs to pay.
export function calculateMemberSubtotal(
  items,
  memberUid
) {

  return items
    .filter((item) => item.memberUid === memberUid)
    .reduce(
      (sum, item) =>
        sum + calculateItemTotalCents(item),
      0
    ) / 100
}


// =========================================
// GROUP TOTAL
// =========================================

// Calculate the total cost of the entire group order.
export function calculateGroupTotal(items) {

  return items.reduce(
    (sum, item) =>
      sum + calculateItemTotalCents(item),
    0
  ) / 100
}


// =========================================
// MEMBER BREAKDOWN
// =========================================

// Generate an individual payment breakdown.
export function getMemberBreakdown(
  members,
  items
) {

  return members.map((member) => {

    const memberItems = items.filter(
      (item) => item.memberUid === member.uid
    )

    return {
      uid: member.uid,
      displayName: member.displayName,
      items: memberItems,

      totalQuantity: memberItems.reduce(
        (sum, item) => sum + item.qty,
        0
      ),

      subtotal: calculateMemberSubtotal(
        memberItems,
        member.uid
      ),
    }
  })
}


// =========================================
// TOTAL ITEM QUANTITY
// =========================================

// Count all food quantities in the shared cart.
export function calculateTotalQuantity(items) {

  return items.reduce(
    (sum, item) => sum + item.qty,
    0
  )
}


// =========================================
// CURRENCY FORMATTING
// =========================================

// Display a price in Malaysian Ringgit.
export function formatCurrency(amount) {

  return `RM${amount.toFixed(2)}`
}
