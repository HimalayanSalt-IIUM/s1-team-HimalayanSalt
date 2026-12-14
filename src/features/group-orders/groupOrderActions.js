
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import {
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'

import { db, auth } from '../../firebase.js'


// Cancel an existing group order.
// Only the host can cancel an open group.
export async function cancelGroupOrder(groupId) {

  const user = auth.currentUser

  if (!user) {
    throw new Error('Please log in first.')
  }

  if (
    typeof groupId !== 'string' ||
    !/^[A-F0-9]{32}$/.test(groupId)
  ) {
    throw new Error('Invalid group ID.')
  }

  const groupRef = doc(
    db,
    'groupOrders',
    groupId
  )

  // Use a transaction to prevent conflicts
  // between cancellation and checkout.
  await runTransaction(db, async (transaction) => {

    const groupSnapshot = await transaction.get(groupRef)

    if (!groupSnapshot.exists()) {
      throw new Error('Group order does not exist.')
    }

    const group = groupSnapshot.data()

    // Only the host can cancel the group.
    if (group.hostUid !== user.uid) {
      throw new Error(
        'Only the host can cancel the group order.'
      )
    }

    // Submitted or cancelled groups cannot be cancelled.
    if (group.status !== 'open') {
      throw new Error(
        'Only an open group order can be cancelled.'
      )
    }

    // Keep the existing records for reference.
    // Do not permanently delete the group or its items.
    transaction.update(groupRef, {
      status: 'cancelled',
      cancelledAt: serverTimestamp(),
    })
  })

  return groupId
}
