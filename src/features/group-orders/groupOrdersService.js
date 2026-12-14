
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


// =========================================
// CONSTANTS
// =========================================

// Maximum quantity per menu item.
const MAX_ITEM_QUANTITY = 20


// =========================================
// HELPER FUNCTIONS
// =========================================

// Get the currently authenticated user.
function requireUser() {
  const user = auth.currentUser

  if (!user) {
    throw new Error('Please log in first.')
  }

  return user
}


// Generate a secure and unpredictable group invitation code.
function generateGroupCode() {
  return crypto.randomUUID()
    .replaceAll('-', '')
    .toUpperCase()
}


// =========================================
// CREATE GROUP ORDER
// =========================================

// Create a new group order for a selected restaurant.
export async function createGroupOrder(shopId) {

  const user = requireUser()

  if (
    typeof shopId !== 'string' ||
    !shopId ||
    shopId.includes('/')
  ) {
    throw new Error('Invalid restaurant.')
  }

  // Check whether the restaurant exists and is approved.
  const vendorRef = doc(db, 'vendors', shopId)
  const vendorSnapshot = await getDoc(vendorRef)

  if (
    !vendorSnapshot.exists() ||
    vendorSnapshot.data().approved !== true
  ) {
    throw new Error('Restaurant is not available.')
  }

  const vendor = vendorSnapshot.data()

  // Generate the group invitation code.
  const groupId = generateGroupCode()

  const groupRef = doc(
    db,
    'groupOrders',
    groupId
  )

  const memberRef = doc(
    db,
    'groupOrders',
    groupId,
    'members',
    user.uid
  )

  // Create the group and host membership together.
  const batch = writeBatch(db)

  batch.set(groupRef, {
    shopId,
    shopName: vendor.name,
    hostUid: user.uid,
    status: 'open',
    revision: 0,
    orderId: null,
    createdAt: serverTimestamp(),
  })

  batch.set(memberRef, {
    uid: user.uid,
    displayName: user.displayName || 'Student',
    joinedAt: serverTimestamp(),
  })

  await batch.commit()

  return groupId
}


// =========================================
// JOIN GROUP ORDER
// =========================================

// Join an existing group using its invitation code.
export async function joinGroupOrder(invitationCode) {

  const user = requireUser()

  const groupId = invitationCode
    .trim()
    .toUpperCase()

  // Validate the invitation code format.
  if (!/^[A-F0-9]{32}$/.test(groupId)) {
    throw new Error('Invalid group invitation code.')
  }

  const memberRef = doc(
    db,
    'groupOrders',
    groupId,
    'members',
    user.uid
  )

  // Check whether the student has already joined.
  const existingMember = await getDoc(memberRef)

  if (existingMember.exists()) {
    return groupId
  }

  // Firestore rules must verify that the group exists
  // and is still open before allowing membership.
  await setDoc(memberRef, {
    uid: user.uid,
    displayName: user.displayName || 'Student',
    joinedAt: serverTimestamp(),
  })

  return groupId
}


// =========================================
// REAL-TIME GROUP SUBSCRIPTION
// =========================================

// Listen to changes in a group order.
export function subscribeToGroupOrder(
  groupId,
  onData,
  onError
) {

  const groupRef = doc(
    db,
    'groupOrders',
    groupId
  )

  return onSnapshot(
    groupRef,

    (snapshot) => {

      if (!snapshot.exists()) {
        onData(null)
        return
      }

      onData({
        ...snapshot.data(),
        id: snapshot.id,
      })
    },

    onError
  )
}


// =========================================
// REAL-TIME MEMBER SUBSCRIPTION
// =========================================

// Listen to members of the group.
export function subscribeToGroupMembers(
  groupId,
  onData,
  onError
) {

  const membersRef = collection(
    db,
    'groupOrders',
    groupId,
    'members'
  )

  return onSnapshot(
    membersRef,

    (snapshot) => {

      const members = snapshot.docs.map((document) => ({
        ...document.data(),
        id: document.id,
      }))

      onData(members)
    },

    onError
  )
}


// =========================================
// REAL-TIME SHARED CART SUBSCRIPTION
// =========================================

// Listen to the shared group cart.
export function subscribeToGroupItems(
  groupId,
  onData,
  onError
) {

  const itemsRef = collection(
    db,
    'groupOrders',
    groupId,
    'items'
  )

  return onSnapshot(
    itemsRef,

    (snapshot) => {

      const items = snapshot.docs.map((document) => ({
        ...document.data(),
        id: document.id,
      }))

      onData(items)
    },

    onError
  )
}


// =========================================
// SHARED GROUP CART CRUD
// =========================================

// Change an item in the current user's group cart.
async function changeGroupItem(
  groupId,
  menuItemId,
  calculateQuantity
) {

  const user = requireUser()

  // Validate the group ID.
  if (!/^[A-F0-9]{32}$/.test(groupId)) {
    throw new Error('Invalid group ID.')
  }

  // Validate the selected menu item.
  if (
    typeof menuItemId !== 'string' ||
    !menuItemId ||
    menuItemId.includes('/')
  ) {
    throw new Error('Invalid menu item.')
  }

  const groupRef = doc(
    db,
    'groupOrders',
    groupId
  )

  const memberRef = doc(
    db,
    'groupOrders',
    groupId,
    'members',
    user.uid
  )

  // Each member has their own cart entry
  // for each menu item.
  const cartItemId = `${user.uid}_${menuItemId}`

  const cartItemRef = doc(
    db,
    'groupOrders',
    groupId,
    'items',
    cartItemId
  )

  // Use a transaction to prevent conflicting cart updates.
  await runTransaction(db, async (transaction) => {

    // Retrieve the current group.
    const groupSnapshot = await transaction.get(groupRef)

    if (!groupSnapshot.exists()) {
      throw new Error('Group order does not exist.')
    }

    const group = groupSnapshot.data()

    // Only open groups can be modified.
    if (group.status !== 'open') {
      throw new Error('This group order is closed.')
    }

    // Verify that the current user is a group member.
    const memberSnapshot = await transaction.get(memberRef)

    if (!memberSnapshot.exists()) {
      throw new Error('Please join the group first.')
    }

    // Retrieve the current cart item.
    const cartSnapshot = await transaction.get(cartItemRef)

    // Prevent users from modifying another member's item.
    if (
      cartSnapshot.exists() &&
      cartSnapshot.data().memberUid !== user.uid
    ) {
      throw new Error(
        'You cannot modify another member’s item.'
      )
    }

    const currentQuantity = cartSnapshot.exists()
      ? cartSnapshot.data().qty
      : 0

    const quantity = calculateQuantity(currentQuantity)

    // Validate the new quantity.
    if (
      !Number.isInteger(quantity) ||
      quantity < 0 ||
      quantity > MAX_ITEM_QUANTITY
    ) {
      throw new Error('Quantity must be between 0 and 20.')
    }

    // Remove the item when quantity reaches zero.
    if (quantity === 0) {

      if (!cartSnapshot.exists()) {
        return
      }

      transaction.delete(cartItemRef)

      transaction.update(groupRef, {
        revision: group.revision + 1,
      })

      return
    }

    // Retrieve the selected restaurant.
    const vendorRef = doc(
      db,
      'vendors',
      group.shopId
    )

    const vendorSnapshot = await transaction.get(vendorRef)

    // The restaurant must be approved and open.
    if (
      !vendorSnapshot.exists() ||
      vendorSnapshot.data().approved !== true ||
      vendorSnapshot.data().isOpen !== true
    ) {
      throw new Error(
        'This restaurant is currently unavailable.'
      )
    }

    // Retrieve the real menu item from Firestore.
    const menuRef = doc(
      db,
      'vendors',
      group.shopId,
      'menu',
      menuItemId
    )

    const menuSnapshot = await transaction.get(menuRef)

    if (!menuSnapshot.exists()) {
      throw new Error('Menu item does not exist.')
    }

    const item = menuSnapshot.data()

    // Check whether the food is available.
    if (item.available !== true) {
      throw new Error('This item is currently unavailable.')
    }

    // Validate the menu item price.
    if (!Number.isFinite(item.price) || item.price < 0) {
      throw new Error('Invalid menu item price.')
    }

    // Create or update the member's cart item.
    transaction.set(cartItemRef, {
      memberUid: user.uid,
      memberName: memberSnapshot.data().displayName,
      menuItemId,
      name: item.name,
      price: item.price,
      qty: quantity,
      updatedAt: serverTimestamp(),
    })

    // Track every cart modification.
    transaction.update(groupRef, {
      revision: group.revision + 1,
    })
  })
}


// =========================================
// CREATE: ADD GROUP CART ITEM
// =========================================

// Add a menu item to the shared cart.
export function addGroupItem(
  groupId,
  menuItemId
) {

  return changeGroupItem(
    groupId,
    menuItemId,
    (currentQuantity) => currentQuantity + 1
  )
}


// =========================================
// UPDATE: CHANGE ITEM QUANTITY
// =========================================

// Change the quantity of the user's own item.
export function updateGroupItemQuantity(
  groupId,
  menuItemId,
  quantity
) {

  return changeGroupItem(
    groupId,
    menuItemId,
    () => quantity
  )
}


// =========================================
// DELETE: REMOVE GROUP CART ITEM
// =========================================

// Remove the user's own item.
export function removeGroupItem(
  groupId,
  menuItemId
) {

  return changeGroupItem(
    groupId,
    menuItemId,
    () => 0
  )
}


// =========================================
// GROUP CHECKOUT TRANSACTION
// Developer: 2417185 - Majdi
// =========================================

// Submit the combined group order to the restaurant.
export async function submitGroupOrder(groupId, details) {

  const user = requireUser()

  // Validate the group ID.
  if (!/^[A-F0-9]{32}$/.test(groupId)) {
    throw new Error('Invalid group ID.')
  }

  // Validate checkout information.
  const studentName = details?.name?.trim()
  const mahallah = details?.mahallah?.trim()
  const pickupTime = details?.pickupTime?.trim()

  if (!studentName || !mahallah || !pickupTime) {
    throw new Error('Complete all checkout fields.')
  }

  const groupRef = doc(
    db,
    'groupOrders',
    groupId
  )

  // Get the latest group information from the server.
  const initialSnapshot = await getDocFromServer(groupRef)

  if (!initialSnapshot.exists()) {
    throw new Error('Group order does not exist.')
  }

  const initialGroup = initialSnapshot.data()

  // Only the host can submit the group order.
  if (initialGroup.hostUid !== user.uid) {
    throw new Error('Only the host can submit the order.')
  }

  if (initialGroup.status !== 'open') {
    throw new Error('This group order is already closed.')
  }

  // Record the cart revision before loading its items.
  const expectedRevision = initialGroup.revision

  const itemsRef = collection(
    db,
    'groupOrders',
    groupId,
    'items'
  )

  // Retrieve the latest shared cart.
  const cartSnapshot = await getDocsFromServer(itemsRef)

  if (cartSnapshot.empty) {
    throw new Error('The group cart is empty.')
  }

  // Limit checkout size for this application.
  if (cartSnapshot.size > 50) {
    throw new Error(
      'A group order cannot contain more than 50 cart entries.'
    )
  }

  // Use a fixed order ID to help prevent duplicate orders.
  const orderId = `group-${groupId}`

  const orderRef = doc(
    db,
    'orders',
    orderId
  )

  // Submit the order and close the group atomically.
  await runTransaction(db, async (transaction) => {

    const groupSnapshot = await transaction.get(groupRef)

    if (!groupSnapshot.exists()) {
      throw new Error('Group order does not exist.')
    }

    const group = groupSnapshot.data()

    // Verify the host again inside the transaction.
    if (group.hostUid !== user.uid) {
      throw new Error('Only the host can submit the order.')
    }

    // Prevent repeated submissions.
    if (group.status !== 'open') {
      throw new Error('This group order is already closed.')
    }

    // Stop checkout if a member changed the cart.
    if (group.revision !== expectedRevision) {
      throw new Error(
        'The group cart has changed. Please review and try again.'
      )
    }

    // Retrieve the restaurant information.
    const vendorRef = doc(
      db,
      'vendors',
      group.shopId
    )

    const vendorSnapshot = await transaction.get(vendorRef)

    if (!vendorSnapshot.exists()) {
      throw new Error('Restaurant does not exist.')
    }

    const vendor = vendorSnapshot.data()

    // Verify restaurant availability and ownership.
    if (
      vendor.approved !== true ||
      vendor.isOpen !== true ||
      !vendor.ownerUid
    ) {
      throw new Error('Restaurant is currently unavailable.')
    }

    // Combine quantities for identical menu items.
    const combinedItems = new Map()

    // Cache menu documents to avoid repeated reads.
    const menuCache = new Map()

    // Store the total in cents.
    let totalCents = 0

    // Validate every cart item before submitting.
    for (const cartDocument of cartSnapshot.docs) {

      const currentSnapshot = await transaction.get(
        cartDocument.ref
      )

      if (!currentSnapshot.exists()) {
        throw new Error(
          'A cart item has been removed. Please try again.'
        )
      }

      const cartItem = currentSnapshot.data()

      // Validate the quantity.
      if (
        !Number.isInteger(cartItem.qty) ||
        cartItem.qty < 1 ||
        cartItem.qty > MAX_ITEM_QUANTITY
      ) {
        throw new Error('Invalid cart item quantity.')
      }

      const menuItemId = cartItem.menuItemId

      // Validate the menu item ID.
      if (
        typeof menuItemId !== 'string' ||
        !menuItemId ||
        menuItemId.includes('/')
      ) {
        throw new Error('Invalid menu item.')
      }

      // Retrieve the original menu item.
      if (!menuCache.has(menuItemId)) {

        const menuRef = doc(
          db,
          'vendors',
          group.shopId,
          'menu',
          menuItemId
        )

        const menuSnapshot = await transaction.get(menuRef)

        if (!menuSnapshot.exists()) {
          throw new Error('A menu item no longer exists.')
        }

        menuCache.set(
          menuItemId,
          menuSnapshot.data()
        )
      }

      const menuItem = menuCache.get(menuItemId)

      // Check whether the item is still available.
      if (menuItem.available !== true) {
        throw new Error(
          `${menuItem.name} is currently unavailable.`
        )
      }

      // Validate the current menu price.
      if (
        !Number.isFinite(menuItem.price) ||
        menuItem.price < 0
      ) {
        throw new Error('Invalid menu item price.')
      }

      // Convert the price into cents.
      const priceCents = Math.round(menuItem.price * 100)

      // Prevent checkout using outdated prices.
      if (cartItem.price !== menuItem.price) {
        throw new Error(
          `The price of ${menuItem.name} has changed. ` +
          'Please update the cart before checkout.'
        )
      }

      // Combine identical items from different members.
      const existing = combinedItems.get(menuItemId)

      if (existing) {

        existing.qty += cartItem.qty

      } else {

        combinedItems.set(menuItemId, {
          itemId: menuItemId,
          name: menuItem.name,
          price: priceCents / 100,
          qty: cartItem.qty,
        })
      }

      // Calculate prices in cents to avoid rounding errors.
      totalCents += priceCents * cartItem.qty
    }

    // Create an order compatible with the existing dashboard.
    transaction.set(orderRef, {

      // Group order information.
      groupOrderId: groupId,
      isGroupOrder: true,

      // The host is responsible for checkout.
      studentUid: user.uid,
      studentName,

      // Pickup information.
      mahallah,
      pickupTime,

      // Vendor information.
      vendorId: group.shopId,
      vendorName: vendor.name,
      vendorOwnerUid: vendor.ownerUid,

      // Combined food items.
      items: Array.from(combinedItems.values()),

      // Final group order total.
      total: totalCents / 100,

      // Existing order status workflow.
      status: 'Received',

      // Creation timestamp.
      createdAt: serverTimestamp(),
    })

    // Close the shared group cart in the same transaction.
    transaction.update(groupRef, {
      status: 'submitted',
      orderId,
      submittedAt: serverTimestamp(),
    })
  })

  return orderId
}
