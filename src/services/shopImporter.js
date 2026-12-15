
// Shared shop importer for HimalayanSalt.
// Developed by 2417185 - Majdi.

import {
  doc,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'

import { db, auth } from '../firebase.js'

import {
  isSoldOut,
  soldOutFields,
} from '../features/opening-hours/openingHoursLogic.js'

// Import one shop with its menu and assigned owner.
export async function importShop(shop, ownerUid) {

  const adminUid = auth.currentUser?.uid

  if (!adminUid) {
    throw new Error('Please sign in as an admin.')
  }

  // Validate the shop information.
  if (!shop || !/^\d{7}-[a-z0-9-]+$/.test(shop.id)) {
    throw new Error('Invalid shop ID.')
  }

  if (!shop.name || !ownerUid?.trim()) {
    throw new Error('Shop name and owner UID are required.')
  }

  if (!Array.isArray(shop.menu) || shop.menu.length === 0) {
    throw new Error('The shop must contain menu items.')
  }

  const { id, menu, ...vendor } = shop

  const matric = id.split('-')[0]

  const itemIds = new Set()

  // Validate menu IDs and prices.
  for (const item of menu) {
    if (
      typeof item.id !== 'string' ||
      !item.id.startsWith(`${matric}-`) ||
      item.id.includes('/') ||
      itemIds.has(item.id) ||
      !item.name ||
      !Number.isFinite(item.price) ||
      item.price < 0
    ) {
      throw new Error('Invalid or duplicate menu item.')
    }

    itemIds.add(item.id)
  }

  const vendorRef = doc(db, 'vendors', id)

  const ownerRef = doc(db, 'users', ownerUid.trim())

  const adminRef = doc(db, 'users', adminUid)

  // Import shop and menu in one transaction.
  await runTransaction(db, async (transaction) => {

    const admin = await transaction.get(adminRef)

    if (!admin.exists() || admin.data().role !== 'admin') {
      throw new Error('Only admins can import shops.')
    }

    const owner = await transaction.get(ownerRef)

    if (!owner.exists()) {
      throw new Error('Owner account does not exist.')
    }

    if (!['student', 'vendor'].includes(owner.data().role)) {
      throw new Error('Select a student or vendor account.')
    }

    const existingShop = await transaction.get(vendorRef)

    // Prevent overwriting an existing shop.
    if (existingShop.exists()) {
      throw new Error('This shop already exists.')
    }

    const menuRefs = menu.map((item) =>
      doc(db, 'vendors', id, 'menu', item.id)
    )

    // Check existing menu documents before writing.
    for (const ref of menuRefs) {
      const existingItem = await transaction.get(ref)

      if (existingItem.exists()) {
        throw new Error('A menu item already exists.')
      }
    }

    // Create the vendor with the assigned owner.
    transaction.set(vendorRef, {
      ...vendor,
      ownerUid: ownerUid.trim(),
      approved: false,
      isOpen: false,
      createdAt: serverTimestamp(),
    })

    // Create all menu items.
    menu.forEach((item, index) => {

      const { id: itemId, ...itemData } = item

      transaction.set(menuRefs[index], {
        ...itemData,
        photoUrl: itemData.photoUrl ?? null,
        ...soldOutFields(isSoldOut(itemData)),
        special: false,
        specialEndsAt: null,
      })
    })
  })

  return {
    vendorId: id,
    vendorName: shop.name,
    menuCount: menu.length,
  }
}
