
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import {
  doc,
  collection,
  getDoc,
  getDocFromServer,
  getDocsFromServer,
  setDoc,
  writeBatch,
  onSnapshot,
  serverTimestamp,
  runTransaction,
} from 'firebase/firestore'

import { db, auth } from '../../firebase.js'

const MAX_QUANTITY = 20

function requireUser() {
  if (!auth.currentUser) {
    throw new Error('Please log in first.')
  }

  return auth.currentUser
}

function groupRef(groupId) {
  if (!/^[A-F0-9]{32}$/.test(groupId)) {
    throw new Error('Invalid group code.')
  }

  return doc(db, 'groupOrders', groupId)
}

function memberRef(groupId, uid) {
  return doc(groupRef(groupId), 'members', uid)
}

function itemsRef(groupId) {
  return collection(groupRef(groupId), 'items')
}

function memberData(user) {
  return {
    uid: user.uid,
    displayName: user.displayName || 'Student',
    joinedAt: serverTimestamp(),
  }
}

function requireOpenGroup(snapshot) {
  if (!snapshot.exists()) {
    throw new Error('Group not found.')
  }

  const group = snapshot.data()

  if (group.status !== 'open') {
    throw new Error('This group is closed.')
  }

  return group
}

function requireAvailableVendor(snapshot) {
  const vendor = snapshot.data()

  if (!vendor || !vendor.approved || !vendor.isOpen) {
    throw new Error('Restaurant is unavailable.')
  }

  return vendor
}

function requireAvailableItem(snapshot) {
  const item = snapshot.data()

  if (
    !item ||
    item.available !== true ||
    !Number.isFinite(item.price) ||
    item.price < 0
  ) {
    throw new Error('Menu item is unavailable.')
  }

  return item
}

// Create a group and its host membership.
export async function createGroupOrder(shopId) {
  const user = requireUser()

  if (!shopId || shopId.includes('/')) {
    throw new Error('Choose a valid restaurant.')
  }

  const vendor = await getDoc(doc(db, 'vendors', shopId))

  if (!vendor.exists() || vendor.data().approved !== true) {
    throw new Error('Restaurant is unavailable.')
  }

  const groupId = crypto.randomUUID()
    .replaceAll('-', '')
    .toUpperCase()

  const batch = writeBatch(db)

  batch.set(groupRef(groupId), {
    shopId,
    shopName: vendor.data().name,
    hostUid: user.uid,
    status: 'open',
    revision: 0,
    orderId: null,
    createdAt: serverTimestamp(),
  })

  batch.set(memberRef(groupId, user.uid), memberData(user))

  await batch.commit()

  return groupId
}

// Join a group using its invitation code.
export async function joinGroupOrder(code) {
  const user = requireUser()
  const groupId = code.trim().toUpperCase()
  const ref = memberRef(groupId, user.uid)

  const member = await getDoc(ref)

  if (!member.exists()) {
    await setDoc(ref, memberData(user))
  }

  return groupId
}

// Listen to changes in the group.
export function subscribeToGroupOrder(groupId, onData, onError) {
  return onSnapshot(
    groupRef(groupId),
    (snapshot) => {
      onData(snapshot.exists()
        ? { ...snapshot.data(), id: snapshot.id }
        : null)
    },
    onError
  )
}

// Shared helper for collection listeners.
function subscribeToCollection(ref, onData, onError) {
  return onSnapshot(
    ref,
    (snapshot) => {
      onData(snapshot.docs.map((item) => ({
        ...item.data(),
        id: item.id,
      })))
    },
    onError
  )
}

export function subscribeToGroupMembers(groupId, onData, onError) {
  return subscribeToCollection(
    collection(groupRef(groupId), 'members'),
    onData,
    onError
  )
}

export function subscribeToGroupItems(groupId, onData, onError) {
  return subscribeToCollection(
    itemsRef(groupId),
    onData,
    onError
  )
}

// Add, update or remove the current user's cart item.
async function changeQuantity(groupId, menuItemId, calculate) {
  const user = requireUser()

  if (!menuItemId || menuItemId.includes('/')) {
    throw new Error('Invalid menu item.')
  }

  const group = groupRef(groupId)
  const member = memberRef(groupId, user.uid)
  const cartItem = doc(
    itemsRef(groupId),
    `${user.uid}_${menuItemId}`
  )

  await runTransaction(db, async (tx) => {
    const data = requireOpenGroup(await tx.get(group))
    const membership = await tx.get(member)
    const current = await tx.get(cartItem)

    if (!membership.exists()) {
      throw new Error('Join the group first.')
    }

    if (
      current.exists() &&
      current.data().memberUid !== user.uid
    ) {
      throw new Error('You can only edit your own items.')
    }

    const qty = calculate(current.data()?.qty ?? 0)

    if (!Number.isInteger(qty) || qty < 0 || qty > MAX_QUANTITY) {
      throw new Error('Quantity must be between 0 and 20.')
    }

    if (qty === 0) {
      if (!current.exists()) return

      tx.delete(cartItem)
    } else {
      requireAvailableVendor(
        await tx.get(doc(db, 'vendors', data.shopId))
      )

      const item = requireAvailableItem(
        await tx.get(doc(db, 'vendors', data.shopId, 'menu', menuItemId))
      )

      tx.set(cartItem, {
        memberUid: user.uid,
        memberName: membership.data().displayName,
        menuItemId,
        name: item.name,
        price: item.price,
        qty,
        updatedAt: serverTimestamp(),
      })
    }

    // Keep checkout consistent when members edit the cart.
    tx.update(group, {
      revision: data.revision + 1,
    })
  })
}

export function addGroupItem(groupId, menuItemId) {
  return changeQuantity(groupId, menuItemId, (qty) => qty + 1)
}

export function updateGroupItemQuantity(groupId, menuItemId, qty) {
  return changeQuantity(groupId, menuItemId, () => qty)
}

export function removeGroupItem(groupId, menuItemId) {
  return changeQuantity(groupId, menuItemId, () => 0)
}

// Submit all group items as one normal vendor order.
export async function submitGroupOrder(groupId, details) {
  const user = requireUser()

  const studentName = details.name?.trim()
  const mahallah = details.mahallah?.trim()
  const pickupTime = details.pickupTime?.trim()

  if (!studentName || !mahallah || !pickupTime) {
    throw new Error('Complete all checkout fields.')
  }

  const ref = groupRef(groupId)
  const initial = requireOpenGroup(await getDocFromServer(ref))

  if (initial.hostUid !== user.uid) {
    throw new Error('Only the host can place the order.')
  }

  const cart = await getDocsFromServer(itemsRef(groupId))

  if (cart.empty || cart.size > 50) {
    throw new Error('The cart must contain 1 to 50 entries.')
  }

  const orderId = `group-${groupId}`

  await runTransaction(db, async (tx) => {
    const group = requireOpenGroup(await tx.get(ref))

    if (group.hostUid !== user.uid) {
      throw new Error('Only the host can place the order.')
    }

    if (group.revision !== initial.revision) {
      throw new Error('Cart changed. Please try again.')
    }

    const vendor = requireAvailableVendor(
      await tx.get(doc(db, 'vendors', group.shopId))
    )

    if (!vendor.ownerUid) {
      throw new Error('Restaurant owner not found.')
    }

    const combined = new Map()
    const menuCache = new Map()
    let totalCents = 0

    for (const entry of cart.docs) {
      const current = await tx.get(entry.ref)

      if (!current.exists()) {
        throw new Error('Cart changed. Please try again.')
      }

      const { menuItemId, qty, price } = current.data()

      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QUANTITY) {
        throw new Error('Invalid item quantity.')
      }

      if (!menuCache.has(menuItemId)) {
        menuCache.set(
          menuItemId,
          requireAvailableItem(
            await tx.get(
              doc(db, 'vendors', group.shopId, 'menu', menuItemId)
            )
          )
        )
      }

      const item = menuCache.get(menuItemId)

      if (price !== item.price) {
        throw new Error(
          `Price changed for ${item.name}. Update your cart first.`
        )
      }

      const existing = combined.get(menuItemId)
      const cents = Math.round(item.price * 100)

      combined.set(menuItemId, {
        itemId: menuItemId,
        name: item.name,
        price: cents / 100,
        qty: (existing?.qty ?? 0) + qty,
      })

      totalCents += cents * qty
    }

    tx.set(doc(db, 'orders', orderId), {
      groupOrderId: groupId,
      isGroupOrder: true,
      studentUid: user.uid,
      studentName,
      mahallah,
      pickupTime,
      vendorId: group.shopId,
      vendorName: vendor.name,
      vendorOwnerUid: vendor.ownerUid,
      items: [...combined.values()],
      total: totalCents / 100,
      status: 'Received',
      createdAt: serverTimestamp(),
    })

    tx.update(ref, {
      status: 'submitted',
      orderId,
      submittedAt: serverTimestamp(),
    })
  })

  return orderId
}
