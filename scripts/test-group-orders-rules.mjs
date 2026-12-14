
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185
// Automated Firestore Security Rules Tests
// Runs only against the local Firebase Emulator.

import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { before, beforeEach, after, test } from 'node:test'

import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing'

import {
  doc,
  collection,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'


// =========================================
// TEST CONFIGURATION
// =========================================

const PROJECT_ID = 'demo-campuseats-group-orders'

const GROUP_ID = 'A'.repeat(32)
const NEW_GROUP_ID = 'B'.repeat(32)

const SHOP_ID = 'test-restaurant'
const MENU_ID = 'chicken-chop'

const HOST_UID = 'test-host'
const MEMBER_UID = 'test-member'
const OUTSIDER_UID = 'test-outsider'
const VENDOR_UID = 'test-vendor'

const ORDER_ID = `group-${GROUP_ID}`

const GROUP_PATH = `groupOrders/${GROUP_ID}`

let testEnv


// =========================================
// DATABASE HELPERS
// =========================================

function userDb(uid) {
  return testEnv.authenticatedContext(uid).firestore()
}

function guestDb() {
  return testEnv.unauthenticatedContext().firestore()
}

function groupRef(db, groupId = GROUP_ID) {
  return doc(db, 'groupOrders', groupId)
}

function memberRef(db, uid, groupId = GROUP_ID) {
  return doc(
    db,
    'groupOrders',
    groupId,
    'members',
    uid
  )
}

function itemRef(db, uid) {
  return doc(
    db,
    'groupOrders',
    GROUP_ID,
    'items',
    `${uid}_${MENU_ID}`
  )
}

function memberData(uid, displayName) {
  return {
    uid,
    displayName,
    joinedAt: serverTimestamp(),
  }
}

function groupData(hostUid) {
  return {
    shopId: SHOP_ID,
    shopName: 'Test Restaurant',
    hostUid,
    status: 'open',
    revision: 0,
    orderId: null,
    createdAt: serverTimestamp(),
  }
}

function cartData(uid, name, overrides = {}) {
  return {
    memberUid: uid,
    memberName: name,
    menuItemId: MENU_ID,
    name: 'Chicken Chop',
    price: 10,
    qty: 1,
    updatedAt: serverTimestamp(),
    ...overrides,
  }
}

function orderData(uid, overrides = {}) {
  return {
    studentUid: uid,
    studentName: 'Test Student',
    mahallah: 'Ali',
    pickupTime: '18:00',
    vendorId: SHOP_ID,
    vendorName: 'Test Restaurant',
    vendorOwnerUid: VENDOR_UID,
    items: [
      {
        itemId: MENU_ID,
        name: 'Chicken Chop',
        price: 10,
        qty: 1,
      },
    ],
    total: 10,
    status: 'Received',
    createdAt: serverTimestamp(),
    ...overrides,
  }
}


// =========================================
// ATOMIC WRITE HELPERS
// =========================================

function createGroup(db, uid, name) {

  const batch = writeBatch(db)

  batch.set(
    groupRef(db, NEW_GROUP_ID),
    groupData(uid)
  )

  batch.set(
    memberRef(db, uid, NEW_GROUP_ID),
    memberData(uid, name)
  )

  return batch.commit()
}

function writeCart(
  db,
  uid,
  name,
  revision,
  overrides = {}
) {

  const batch = writeBatch(db)

  batch.set(
    itemRef(db, uid),
    cartData(uid, name, overrides)
  )

  batch.update(
    groupRef(db),
    { revision }
  )

  return batch.commit()
}

function removeCart(db, uid, revision) {

  const batch = writeBatch(db)

  batch.delete(
    itemRef(db, uid)
  )

  batch.update(
    groupRef(db),
    { revision }
  )

  return batch.commit()
}

function submitGroup(db, uid, overrides = {}) {

  const batch = writeBatch(db)

  batch.set(
    doc(db, 'orders', ORDER_ID),
    orderData(uid, {
      groupOrderId: GROUP_ID,
      isGroupOrder: true,
      ...overrides,
    })
  )

  batch.update(
    groupRef(db),
    {
      status: 'submitted',
      orderId: ORDER_ID,
      submittedAt: serverTimestamp(),
    }
  )

  return batch.commit()
}

function cancelGroup(db) {

  return updateDoc(
    groupRef(db),
    {
      status: 'cancelled',
      cancelledAt: serverTimestamp(),
    }
  )
}


// =========================================
// INITIALIZE LOCAL EMULATOR
// =========================================

before(async () => {

  const rules = await readFile(
    new URL('../firestore.rules', import.meta.url),
    'utf8'
  )

  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules,
    },
  })
})


// =========================================
// RESET TEST DATABASE BEFORE EVERY TEST
// =========================================

beforeEach(async () => {

  await testEnv.clearFirestore()

  await testEnv.withSecurityRulesDisabled(
    async (context) => {

      const db = context.firestore()
      const batch = writeBatch(db)

      batch.set(
        doc(db, 'vendors', SHOP_ID),
        {
          name: 'Test Restaurant',
          approved: true,
          isOpen: true,
          ownerUid: VENDOR_UID,
        }
      )

      batch.set(
        doc(
          db,
          'vendors',
          SHOP_ID,
          'menu',
          MENU_ID
        ),
        {
          name: 'Chicken Chop',
          price: 10,
          available: true,
        }
      )

      batch.set(
        groupRef(db),
        {
          shopId: SHOP_ID,
          shopName: 'Test Restaurant',
          hostUid: HOST_UID,
          status: 'open',
          revision: 0,
          orderId: null,
          createdAt: Timestamp.now(),
        }
      )

      batch.set(
        memberRef(db, HOST_UID),
        {
          uid: HOST_UID,
          displayName: 'Host',
          joinedAt: Timestamp.now(),
        }
      )

      batch.set(
        memberRef(db, MEMBER_UID),
        {
          uid: MEMBER_UID,
          displayName: 'Member',
          joinedAt: Timestamp.now(),
        }
      )

      await batch.commit()
    }
  )
})


// =========================================
// CLEANUP
// =========================================

after(async () => {

  if (testEnv) {
    await testEnv.cleanup()
  }
})


// =========================================
// GROUP CREATION TESTS
// =========================================

test('01: Authenticated user can create a group', async () => {

  const db = userDb(HOST_UID)

  await assertSucceeds(
    createGroup(db, HOST_UID, 'Host')
  )

  const snapshot = await assertSucceeds(
    getDoc(groupRef(db, NEW_GROUP_ID))
  )

  assert.equal(
    snapshot.data().hostUid,
    HOST_UID
  )
})

test('02: Guest cannot create a group', async () => {

  await assertFails(
    createGroup(
      guestDb(),
      'guest',
      'Guest'
    )
  )
})

test('03: User cannot impersonate another host', async () => {

  await assertFails(
    createGroup(
      userDb(OUTSIDER_UID),
      HOST_UID,
      'Fake Host'
    )
  )
})


// =========================================
// MEMBERSHIP AND PRIVACY TESTS
// =========================================

test('04: Authenticated outsider can join an open group', async () => {

  const db = userDb(OUTSIDER_UID)

  const membership = await assertSucceeds(
    getDoc(memberRef(db, OUTSIDER_UID))
  )

  assert.equal(membership.exists(), false)

  await assertSucceeds(
    setDoc(
      memberRef(db, OUTSIDER_UID),
      memberData(OUTSIDER_UID, 'Friend')
    )
  )

  await assertSucceeds(
    getDoc(groupRef(db))
  )
})

test('05: Outsider cannot read group details', async () => {

  await assertFails(
    getDoc(
      groupRef(userDb(OUTSIDER_UID))
    )
  )
})

test('06: Outsider cannot read shared cart', async () => {

  await assertFails(
    getDocs(
      collection(
        userDb(OUTSIDER_UID),
        GROUP_PATH,
        'items'
      )
    )
  )
})

test('07: Member can read group details and members', async () => {

  const db = userDb(MEMBER_UID)

  await assertSucceeds(
    getDoc(groupRef(db))
  )

  await assertSucceeds(
    getDocs(
      collection(db, GROUP_PATH, 'members')
    )
  )
})

test('08: Outsider cannot list group invitation codes', async () => {

  await assertFails(
    getDocs(
      collection(
        userDb(OUTSIDER_UID),
        'groupOrders'
      )
    )
  )
})

test('09: User cannot create another users membership', async () => {

  const db = userDb(OUTSIDER_UID)

  await assertFails(
    setDoc(
      memberRef(db, 'another-user'),
      memberData('another-user', 'Fake User')
    )
  )
})


// =========================================
// SHARED CART TESTS
// =========================================

test('10: Member can add their own food', async () => {

  const db = userDb(MEMBER_UID)

  await assertSucceeds(
    writeCart(db, MEMBER_UID, 'Member', 1)
  )

  const snapshot = await getDoc(
    itemRef(db, MEMBER_UID)
  )

  assert.equal(snapshot.data().qty, 1)
})

test('11: Member can update their own quantity', async () => {

  const db = userDb(MEMBER_UID)

  await assertSucceeds(
    writeCart(db, MEMBER_UID, 'Member', 1)
  )

  await assertSucceeds(
    writeCart(
      db,
      MEMBER_UID,
      'Member',
      2,
      { qty: 3 }
    )
  )

  const snapshot = await getDoc(
    itemRef(db, MEMBER_UID)
  )

  assert.equal(snapshot.data().qty, 3)
})

test('12: Member can remove their own food', async () => {

  const db = userDb(MEMBER_UID)

  await assertSucceeds(
    writeCart(db, MEMBER_UID, 'Member', 1)
  )

  await assertSucceeds(
    removeCart(db, MEMBER_UID, 2)
  )

  const snapshot = await getDoc(
    itemRef(db, MEMBER_UID)
  )

  assert.equal(snapshot.exists(), false)
})

test('13: Host cannot modify another members food', async () => {

  await assertSucceeds(
    writeCart(
      userDb(MEMBER_UID),
      MEMBER_UID,
      'Member',
      1
    )
  )

  await assertFails(
    writeCart(
      userDb(HOST_UID),
      MEMBER_UID,
      'Member',
      2,
      { qty: 5 }
    )
  )
})

test('14: Host cannot remove another members food', async () => {

  await assertSucceeds(
    writeCart(
      userDb(MEMBER_UID),
      MEMBER_UID,
      'Member',
      1
    )
  )

  await assertFails(
    removeCart(
      userDb(HOST_UID),
      MEMBER_UID,
      2
    )
  )
})

test('15: Member cannot submit a fake menu price', async () => {

  await assertFails(
    writeCart(
      userDb(MEMBER_UID),
      MEMBER_UID,
      'Member',
      1,
      { price: 0.01 }
    )
  )
})

test('16: Member cannot exceed maximum quantity', async () => {

  await assertFails(
    writeCart(
      userDb(MEMBER_UID),
      MEMBER_UID,
      'Member',
      1,
      { qty: 21 }
    )
  )
})

test('17: Cart write requires atomic revision update', async () => {

  const db = userDb(MEMBER_UID)

  await assertFails(
    setDoc(
      itemRef(db, MEMBER_UID),
      cartData(MEMBER_UID, 'Member')
    )
  )
})


// =========================================
// GROUP CHECKOUT TESTS
// =========================================

test('18: Ordinary member cannot submit group order', async () => {

  const db = userDb(MEMBER_UID)

  await assertSucceeds(
    writeCart(db, MEMBER_UID, 'Member', 1)
  )

  await assertFails(
    submitGroup(db, MEMBER_UID)
  )
})

test('19: Host can submit a valid group order', async () => {

  const db = userDb(HOST_UID)

  await assertSucceeds(
    writeCart(db, HOST_UID, 'Host', 1)
  )

  await assertSucceeds(
    submitGroup(db, HOST_UID)
  )

  const group = await getDoc(groupRef(db))

  const order = await getDoc(
    doc(db, 'orders', ORDER_ID)
  )

  assert.equal(group.data().status, 'submitted')
  assert.equal(order.data().isGroupOrder, true)
  assert.equal(order.data().total, 10)
})

test('20: Host cannot submit the same group twice', async () => {

  const db = userDb(HOST_UID)

  await assertSucceeds(
    writeCart(db, HOST_UID, 'Host', 1)
  )

  await assertSucceeds(
    submitGroup(db, HOST_UID)
  )

  await assertFails(
    submitGroup(db, HOST_UID)
  )
})

test('21: Member cannot modify submitted group cart', async () => {

  const host = userDb(HOST_UID)
  const member = userDb(MEMBER_UID)

  await assertSucceeds(
    writeCart(host, HOST_UID, 'Host', 1)
  )

  await assertSucceeds(
    submitGroup(host, HOST_UID)
  )

  await assertFails(
    writeCart(member, MEMBER_UID, 'Member', 2)
  )
})


// =========================================
// CANCELLATION TESTS
// =========================================

test('22: Ordinary member cannot cancel group', async () => {

  await assertFails(
    cancelGroup(userDb(MEMBER_UID))
  )
})

test('23: Host can cancel an open group', async () => {

  const db = userDb(HOST_UID)

  await assertSucceeds(
    cancelGroup(db)
  )

  const snapshot = await getDoc(groupRef(db))

  assert.equal(
    snapshot.data().status,
    'cancelled'
  )
})

test('24: Member cannot modify cancelled group cart', async () => {

  await assertSucceeds(
    cancelGroup(userDb(HOST_UID))
  )

  await assertFails(
    writeCart(
      userDb(MEMBER_UID),
      MEMBER_UID,
      'Member',
      1
    )
  )
})

test('25: Outsider cannot join a cancelled group', async () => {

  await assertSucceeds(
    cancelGroup(userDb(HOST_UID))
  )

  const db = userDb(OUTSIDER_UID)

  await assertFails(
    setDoc(
      memberRef(db, OUTSIDER_UID),
      memberData(OUTSIDER_UID, 'Friend')
    )
  )
})

test('26: Host cannot permanently delete group', async () => {

  const db = userDb(HOST_UID)

  await assertFails(
    deleteDoc(groupRef(db))
  )
})


// =========================================
// EXISTING FEATURE REGRESSION TESTS
// =========================================

test('27: Individual checkout still works', async () => {

  const db = userDb(MEMBER_UID)

  await assertSucceeds(
    setDoc(
      doc(db, 'orders', 'individual-order'),
      orderData(MEMBER_UID)
    )
  )
})

test('28: Individual checkout cannot use reserved group ID', async () => {

  const db = userDb(MEMBER_UID)

  await assertFails(
    setDoc(
      doc(db, 'orders', ORDER_ID),
      orderData(MEMBER_UID)
    )
  )
})

test('29: Existing Ratings and Reviews still work', async () => {

  const student = userDb(MEMBER_UID)
  const vendor = userDb(VENDOR_UID)

  const individualOrderId = 'review-order'

  await assertSucceeds(
    setDoc(
      doc(student, 'orders', individualOrderId),
      orderData(MEMBER_UID)
    )
  )

  await assertSucceeds(
    updateDoc(
      doc(vendor, 'orders', individualOrderId),
      { status: 'Collected' }
    )
  )

  await assertSucceeds(
    setDoc(
      doc(student, 'reviews', individualOrderId),
      {
        orderId: individualOrderId,
        vendorId: SHOP_ID,
        vendorName: 'Test Restaurant',
        studentUid: MEMBER_UID,
        studentName: 'Test Student',
        rating: 5,
        comment: 'Good food!',
        createdAt: serverTimestamp(),
      }
    )
  )
})


// =========================================
// KNOWN SECURITY LIMITATION
// =========================================

test('30: Forged final checkout total must be rejected', async () => {

  const db = userDb(HOST_UID)

  await assertSucceeds(
    writeCart(db, HOST_UID, 'Host', 1)
  )

  // A malicious client attempts to submit
  // a RM10 order with a RM0.01 total.
  //
  // This test is expected to expose the current
  // checkout total validation limitation.

  await assertFails(
    submitGroup(
      db,
      HOST_UID,
      { total: 0.01 }
    )
  )
})
