// Feature: opening hours and sold out · 2417591
import { doc, updateDoc } from 'firebase/firestore'

import { db } from '../../firebase.js'
import { soldOutFields } from './openingHoursLogic.js'

// Save the shop's opening hours, e.g. "7:00 am - 10:00 pm".
export function saveOpeningHours(vendorId, openHours) {
  return updateDoc(
    doc(db, 'vendors', vendorId),
    { openHours }
  )
}

// Mark one menu item as sold out (true) or back on sale (false).
export function setItemSoldOut(vendorId, itemId, soldOut) {
  return updateDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    soldOutFields(soldOut)
  )
}   