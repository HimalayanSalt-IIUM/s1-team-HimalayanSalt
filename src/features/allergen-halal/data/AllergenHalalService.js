import {
  collectionGroup,
  doc,
  onSnapshot,
  query,
  where,
  writeBatch,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore'

import { db } from '../../../firebase.js'

export const TAG = [
  'Halal',
  'Non-Halal',
  'Vegetarian',
  'Nut-Free',
  'Sugar Free',
  'Dairy Free',
  'Gluten Free',
  'High Protein',
]

//Normalize the tag passed to database
function normalizeTags(input) {
  const list = Array.isArray(input) ? input : [input]
  const normalized = []

  for (let i = 0; i < list.length; i += 1) {
    const raw = String(list[i] || '').trim()
    const match = TAG.find((entry) => entry.toLowerCase() === raw.toLowerCase())
    if (!match) {
      throw new Error(`Invalid Tag: ${raw}`)
    }
    if (!normalized.includes(match)) {
      normalized.push(match)
    }
  }

  return normalized
}

export async function addTag(vendorId, menuId, tags) {
  const validTags = normalizeTags(tags)
  const ref = doc(db, 'vendors', vendorId, 'menu', menuId)
  const batch = writeBatch(db)

  batch.update(ref, {
    tags: arrayUnion(...validTags),
  })

  await batch.commit()
}

export async function updateTag(vendorId, menuId, tags) {
  const validTags = normalizeTags(tags)
  const ref = doc(db, 'vendors', vendorId, 'menu', menuId)

  return updateDoc(ref, { tags: validTags })
}

export async function deleteTag(vendorId, menuId, tag) {
  const [validTag] = normalizeTags(tag)
  const ref = doc(db, 'vendors', vendorId, 'menu', menuId)

  return updateDoc(ref, { tags: arrayRemove(validTag) })
}

export function subscribeToTag(tag, onData, onError) {

  //subscribe to all tag
  const isAll = !tag || String(tag).toLowerCase() === 'all'
  
  //Select all menu subcollection in all collection
  const menuGroup = collectionGroup(db, 'menu')

  //Query whether selecting all tag or a certain tag
  const q = isAll
    ? menuGroup //all tag
    : query(menuGroup, where('tags', 'array-contains', normalizeTags(tag)[0])) //array within passed tag

  return onSnapshot(
    q,
    (snapshot) => {
      const items = []
      snapshot.forEach((docSnap) => {
        const data = docSnap.data()
        const parentVendor = docSnap.ref.parent.parent
        items.push({
          id: docSnap.id,
          vendorId: parentVendor ? parentVendor.id : data.vendorId || '',
          name: data.name || '',
          category: data.category || '',
          description: data.description || '',
          price: Number(data.price || 0),
          available: Boolean(data.available),
          tags: Array.isArray(data.tags) ? data.tags : [],
        })
      })
      onData(items)
    },
    (err) => {
      if (onError) onError(err)
    }
  )
}
