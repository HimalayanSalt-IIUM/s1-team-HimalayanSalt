// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import {
  doc,
  collection,
  getDoc,
  getDocFromServer,
  setDoc,
  writeBatch,
  onSnapshot,
  serverTimestamp,
  runTransaction,
} from 'firebase/firestore'

import { db, auth } from '../../firebase.js'

// Integration with Opening Hours and Sold Out.
import {
  getShopStatus,
  isSoldOut,
} from '../opening-hours/openingHoursLogic.js'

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
  const group = snapshot.data()

  if (!group || group.status !== 'open') {
    throw new Error('Group is unavailable or closed.')
  }

  return group
}

// Check restaurant approval and opening hours.
function requireAvailableVendor(snapshot) {
  const vendor = snapshot.data()

  if (!vendor || vendor.approved !== true) {
    throw new Error('Restaurant is unavailable.')
  }

  if (
    vendor.isOpen !== true ||
    getShopStatus(vendor).state !== 'open'
  ) {
    throw new Error('Restaurant is currently closed.')
  }

  return vendor
}

// Check menu availability and sold-out status.
function requireAvailableItem(snapshot) {
  const item = snapshot.data()

  if (
    !item ||
    item.available !== true ||
    isSoldOut(item) ||
    !Number.isFinite(item.price) ||
    item.price < 0
  ) {
    throw new Error('Menu item is unavailable.')
  }

  return item
}

function itemTotalCents(item) {
  return Math.round(item.price * 100) * item.qty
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

    // Cart summary for checkout validation.
    cartLines: [],
    totalCents: 0,
    lastCartItemId: null,

    createdAt: serverTimestamp(),
  })

  batch.set(
    memberRef(groupId, user.uid),
    memberData(user)
  )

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
      onData(
        snapshot.exists()
          ? { ...snapshot.data(), id: snapshot.id }
          : null
      )
    },
    onError
  )
}

// Shared helper for collection listeners.
function subscribeToCollection(ref, onData, onError) {
  return onSnapshot(
    ref,
    (snapshot) => {
      onData(
        snapshot.docs.map((item) => ({
          ...item.data(),
          id: item.id,
        }))
      )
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

// Add, update or remove the user's own item.
async function changeQuantity(groupId, menuItemId, calculate) {
  const user = requireUser()

  if (!menuItemId || menuItemId.includes('/')) {
    throw new Error('Invalid menu item.')
  }

  const ref = groupRef(groupId)
  const member = memberRef(groupId, user.uid)

  const cartItem = doc(
    itemsRef(groupId),
    `${user.uid}_${menuItemId}`
  )

  await runTransaction(db, async (tx) => {
    const group = requireOpenGroup(await tx.get(ref))
    const membership = await tx.get(member)
    const current = await tx.get(cartItem)

    if (!membership.exists()) {
      throw new Error('Join the group first.')
    }

    const oldItem = current.data()

    if (oldItem && oldItem.memberUid !== user.uid) {
      throw new Error('You can only edit your own items.')
    }

    const qty = calculate(oldItem?.qty ?? 0)

    if (!Number.isInteger(qty) || qty < 0 || qty > MAX_QUANTITY) {
      throw new Error('Quantity must be between 0 and 20.')
    }

    if (qty === 0 && !oldItem) return

    // Remove the previous cart line.
    const cartLines = group.cartLines.filter(
      (line) => line.cartItemId !== cartItem.id
    )

    let newItem = null

    if (qty > 0) {
      requireAvailableVendor(
        await tx.get(doc(db, 'vendors', group.shopId))
      )

      const item = requireAvailableItem(
        await tx.get(
          doc(db, 'vendors', group.shopId, 'menu', menuItemId)
        )
      )

      newItem = {
        memberUid: user.uid,
        memberName: membership.data().displayName,
        menuItemId,
        name: item.name,
        price: item.price,
        qty,
        updatedAt: serverTimestamp(),
      }

      cartLines.push({
        cartItemId: cartItem.id,
        itemId: menuItemId,
        name: item.name,
        price: item.price,
        qty,
      })
    }

    if (cartLines.length > 50) {
      throw new Error('Group cart is full.')
    }

    // Calculate the new total using integer cents.
    const totalCents = group.totalCents
      - (oldItem ? itemTotalCents(oldItem) : 0)
      + (newItem ? itemTotalCents(newItem) : 0)

    if (newItem) {
      tx.set(cartItem, newItem)
    } else {
      tx.delete(cartItem)
    }

    // Update the item and cart summary together.
    tx.update(ref, {
      cartLines,
      totalCents,
      lastCartItemId: cartItem.id,
      revision: group.revision + 1,
    })
  })
}

export function addGroupItem(groupId, menuItemId) {
  return changeQuantity(
    groupId,
    menuItemId,
    (qty) => qty + 1
  )
}

export function updateGroupItemQuantity(groupId, menuItemId, qty) {
  return changeQuantity(
    groupId,
    menuItemId,
    () => qty
  )
}

export function removeGroupItem(groupId, menuItemId) {
  return changeQuantity(
    groupId,
    menuItemId,
    () => 0
  )
}

// Submit the group cart as one vendor order.
export async function submitGroupOrder(groupId, details) {
  const user = requireUser()

  const studentName = details.name?.trim()
  const mahallah = details.mahallah?.trim()
  const pickupTime = details.pickupTime?.trim()

  if (!studentName || !mahallah || !pickupTime) {
    throw new Error('Complete all checkout fields.')
  }

  const ref = groupRef(groupId)
  const initial = requireOpenGroup(
    await getDocFromServer(ref)
  )

  const orderId = `group-${groupId}`

  await runTransaction(db, async (tx) => {
    const group = requireOpenGroup(await tx.get(ref))

    if (group.hostUid !== user.uid) {
      throw new Error('Only the host can place the order.')
    }

    if (group.revision !== initial.revision) {
      throw new Error('Cart changed. Please try again.')
    }

    if (!group.cartLines.length) {
      throw new Error('The group cart is empty.')
    }

    // Recheck restaurant approval and opening hours.
    const vendor = requireAvailableVendor(
      await tx.get(doc(db, 'vendors', group.shopId))
    )

    if (!vendor.ownerUid) {
      throw new Error('Restaurant owner not found.')
    }

    // Check current menu availability and prices.
    const menuCache = new Map()

    for (const line of group.cartLines) {
      if (!menuCache.has(line.itemId)) {
        menuCache.set(
          line.itemId,
          requireAvailableItem(
            await tx.get(
              doc(db, 'vendors', group.shopId, 'menu', line.itemId)
            )
          )
        )
      }

      const item = menuCache.get(line.itemId)

      if (item.price !== line.price || item.name !== line.name) {
        throw new Error(
          `Menu changed for ${line.name}. Update the cart first.`
        )
      }
    }

    // Keep the existing CampusEats order format.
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
      items: group.cartLines,
      total: group.totalCents / 100,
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