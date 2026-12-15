
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'

import { db } from '../firebase.js'

import {
  isSoldOut,
  soldOutFields,
} from '../features/opening-hours/openingHoursLogic.js'

// Convert Firestore documents into JavaScript objects.
const list = (snapshot) =>
  snapshot.docs.map((d) => ({
    ...d.data(),
    id: d.id,
  }))

// TODO 2: Listen only to approved vendors.
export function subscribeToVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', true)
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)),
    onError,
  )
}

// Listen to one vendor.
export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => {
      const vendor = snap.exists()
        ? { ...snap.data(), id: snap.id }
        : null

      onData(vendor)
    },
    onError,
  )
}

// Listen to one vendor's menu.
export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    (snapshot) => {
      const menu = snapshot.docs.map((d) => ({
        ...d.data(),
        id: d.id,
        vendorId,
      }))

      onData(menu)
    },
    onError,
  )
}

// Listen to the shop owned by the current user.
export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('ownerUid', '==', uid)
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)[0] ?? null),
    onError,
  )
}

// Listen to vendor applications waiting for admin approval.
export function subscribeToPendingVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', false)
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)),
    onError,
  )
}

// Allow a student to apply to become a vendor.
export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name: name.trim(),
    location: location.trim(),
    openHours: openHours.trim(),
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  })
}

// Approve the shop and promote its owner to vendor.
// Both changes must succeed together.
export async function approveVendor(vendor) {
  const batch = writeBatch(db)

  // Approve the vendor's shop.
  batch.update(
    doc(db, 'vendors', vendor.id),
    { approved: true }
  )

  // Change the shop owner's role from student to vendor.
  batch.update(
    doc(db, 'users', vendor.ownerUid),
    { role: 'vendor' }
  )

  await batch.commit()
}

// Allow a vendor to open or close their shop.
export function setVendorOpen(vendorId, isOpen) {
  return updateDoc(
    doc(db, 'vendors', vendorId),
    { 
      isOpen,
    }
  )
}

// Add a new menu item to a vendor's shop.
export async function addMenuItem(vendorId, item) {
  const ref = doc(
    collection(db, 'vendors', vendorId, 'menu')
  )

  await setDoc(ref, {
    ...item,
    photoUrl: item.photoUrl || null,
    available: true,

    // WEEK 7 B6:
    // New items are not Daily Specials by default.
    special: false,
    specialEndsAt: null,
  })
}

// Mark a menu item as available or sold out.
export function setItemAvailable(vendorId, itemId, available) {
  return updateDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    { available }
  )
}

// Delete a menu item from a vendor's shop.
export function deleteMenuItem(vendorId, itemId) {
  return deleteDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId)
  )
}


// =========================================
// WEEK 7 B6: DAILY SPECIAL WITH COUNTDOWN
// =========================================

// Allow the vendor to select today's special
// and configure its countdown deadline.
export async function setDailySpecial(
  vendorId,
  itemId,
  endsAt
) {

  // Validate the selected food item.
  if (!vendorId || !itemId) {
    throw new Error('Please select a menu item.')
  }

  // Convert the supplied deadline into a JavaScript Date.
  const endDate = new Date(endsAt)

  // Reject an invalid deadline.
  if (!endsAt || Number.isNaN(endDate.getTime())) {
    throw new Error('Please enter a valid end date and time.')
  }

  // The special must end in the future.
  if (endDate.getTime() <= Date.now()) {
    throw new Error('The end time must be in the future.')
  }

  // Convert the JavaScript Date into a Firestore Timestamp.
  const deadline = Timestamp.fromDate(endDate)

  // Retrieve the current menu from Firestore.
  const menuRef = collection(
    db,
    'vendors',
    vendorId,
    'menu'
  )

  const snapshot = await getDocs(menuRef)

  // Find the selected menu item.
  const selectedItem = snapshot.docs.find(
    (item) => item.id === itemId
  )

  // Ensure that the selected item exists.
  if (!selectedItem) {
    throw new Error('The selected menu item does not exist.')
  }

  // A sold-out item cannot become today's special.
  if (isSoldOut(selectedItem.data())) {
    throw new Error('Please select an available menu item.')
  }

  // Use a batch so that clearing the previous special
  // and assigning the new special happen together.
  const batch = writeBatch(db)

  for (const item of snapshot.docs) {

    if (item.id === itemId) {

      // Assign the new Daily Special.
      batch.update(item.ref, {
        special: true,
        specialEndsAt: deadline,
      })

    } else if (item.data().special === true) {

      // Remove the previous Daily Special.
      batch.update(item.ref, {
        special: false,
        specialEndsAt: null,
      })

    }
  }

  // Apply all changes together.
  await batch.commit()
}


// Remove the current Daily Special from the restaurant.
export async function clearDailySpecial(vendorId) {

  // Find menu items marked as special.
  const q = query(
    collection(db, 'vendors', vendorId, 'menu'),
    where('special', '==', true)
  )

  const snapshot = await getDocs(q)

  // Nothing needs to be changed if there is no special.
  if (snapshot.empty) return

  const batch = writeBatch(db)

  for (const item of snapshot.docs) {

    // Remove the special status and countdown deadline.
    batch.update(item.ref, {
      special: false,
      specialEndsAt: null,
    })
  }

  await batch.commit()
}


// =========================================
// WEEK 6 AND 7: DEMO DATA SEEDING
// =========================================

// Copy vendors.json into Cloud Firestore.
// Preserve existing shop ownership and Daily Special timestamps.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)

  for (const { menu, id, ...vendor } of vendors) {

    // Reference the vendor's document.
    const vendorRef = doc(db, 'vendors', id)

    // Read the existing vendor document.
    const existingVendor = await getDoc(vendorRef)

    // Preserve the shop's existing owner if one is assigned.
    const ownerUid = existingVendor.exists()
      ? existingVendor.data().ownerUid ?? null
      : null

    // Week 7: All seeded demo shops must be approved.
    batch.set(
      vendorRef,
      {
        ...vendor,
        approved: true,
        ownerUid,
      },
      { merge: true }
    )

    // Write every menu item for this vendor.
    for (const { id: itemId, ...item } of menu) {

      // Reference the menu item's document.
      const itemRef = doc(
        db,
        'vendors',
        id,
        'menu',
        itemId
      )

      // Read the existing document from Firestore.
      const existing = await getDoc(itemRef)

      // Copy the menu item data from vendors.json.
      const itemData = { ...item, ...soldOutFields(isSoldOut(item)) }

      // Preserve the vendor's existing Daily Special settings,
      // including a deliberately cleared special.
      if (existing.exists()) {

        const existingData = existing.data()

        if (existingData.special !== undefined) {
          itemData.special = existingData.special
        }

        if (existingData.specialEndsAt !== undefined) {
          itemData.specialEndsAt = existingData.specialEndsAt
        }
      }

      // Add the menu item to the batch.
      batch.set(itemRef, itemData, { merge: true })
    }
  }

  // Upload all vendors and menus together.
  await batch.commit()
}
