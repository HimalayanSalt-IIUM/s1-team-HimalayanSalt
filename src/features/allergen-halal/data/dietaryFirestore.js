import {
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'

/**
 * Common allergens and Halal status constants.
 * Store these exact keys on menu items and vendor documents.
 */
export const COMMON_ALLERGENS = [
  'peanuts',
  'tree-nuts',
  'dairy',
  'eggs',
  'gluten',
  'soy',
  'shellfish',
  'fish',
  'sesame',
]

export const HALAL_STATUS = {
  CERTIFIED: 'certified',       // Official Halal certificate uploaded/verified
  MUSLIM_OWNED: 'muslim-owned', // Muslim-owned / self-declared Halal kitchen
  NON_HALAL: 'non-halal',       // Contains pork/alcohol or non-Halal prep
  UNSPECIFIED: 'unspecified',   // Not yet declared
}

/**
 * Normalizes a menu item's dietary fields safely.
 * Expected fields on each item in `vendors/{vendorId}/menuItems/{itemId}`
 * (or embedded `menu` array):
 * - halalStatus: 'certified' | 'muslim-owned' | 'non-halal' | 'unspecified'
 * - halalCertRef: string (optional certificate number/note)
 * - allergens: string[] (e.g. ['peanuts', 'dairy'])
 */
export function normalizeItemDietary(item = {}) {
  return {
    halalStatus: item.halalStatus || HALAL_STATUS.UNSPECIFIED,
    halalCertRef: item.halalCertRef || '',
    allergens: Array.isArray(item.allergens) ? item.allergens : [],
  }
}

/**
 * Updates dietary metadata on a specific menu item subcollection document.
 * Path: vendors/{vendorId}/menuItems/{itemId}
 */
export async function updateMenuItemDietary(db, vendorId, itemId, dietaryData) {
  if (!db || !vendorId || !itemId) {
    throw new Error('Missing db, vendorId, or itemId for dietary update.')
  }

  const normalized = normalizeItemDietary(dietaryData)
  const itemRef = doc(db, 'vendors', vendorId, 'menuItems', itemId)

  await updateDoc(itemRef, {
    halalStatus: normalized.halalStatus,
    halalCertRef: normalized.halalCertRef,
    allergens: normalized.allergens,
    dietaryUpdatedAt: serverTimestamp(),
  })

  return normalized
}

/**
 * Updates a vendor's overall kitchen Halal & allergen policy on `vendors/{vendorId}`.
 */
export async function updateVendorDietaryPolicy(db, vendorId, policy) {
  if (!db || !vendorId) {
    throw new Error('Missing db or vendorId for policy update.')
  }

  const vendorRef = doc(db, 'vendors', vendorId)
  await updateDoc(vendorRef, {
    defaultHalalStatus: policy.defaultHalalStatus || HALAL_STATUS.UNSPECIFIED,
    halalCertNumber: policy.halalCertNumber || '',
    crossContaminationNote: policy.crossContaminationNote || '',
    dietaryUpdatedAt: serverTimestamp(),
  })
}

/**
 * Fetches a single vendor's dietary policy from Firestore.
 */
export async function fetchVendorDietaryPolicy(db, vendorId) {
  const vendorRef = doc(db, 'vendors', vendorId)
  const snap = await getDoc(vendorRef)
  if (!snap.exists()) return null

  const data = snap.data()
  return {
    defaultHalalStatus: data.defaultHalalStatus || HALAL_STATUS.UNSPECIFIED,
    halalCertNumber: data.halalCertNumber || '',
    crossContaminationNote: data.crossContaminationNote || '',
  }
}
