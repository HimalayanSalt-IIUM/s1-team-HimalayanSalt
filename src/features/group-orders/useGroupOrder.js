
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import { useEffect, useState } from 'react'

import {
  subscribeToGroupOrder,
  subscribeToGroupMembers,
  subscribeToGroupItems,
} from './groupOrdersService.js'

import {
  calculateMemberSubtotal,
  calculateGroupTotal,
  calculateTotalQuantity,
  getMemberBreakdown,
} from './groupOrdersUtils.js'


// Initial state for a group order subscription.
function createInitialState() {
  return {
    group: null,
    members: [],
    items: [],
    loading: true,
    error: null,
  }
}


// Subscribe to a group order and calculate its summary.
export function useGroupOrder(groupId, userUid) {

  const [snapshot, setSnapshot] = useState(null)

  const subscriptionKey = groupId && userUid
    ? `${groupId}:${userUid}`
    : null

  const validGroupId =
    typeof groupId === 'string' &&
    /^[A-F0-9]{32}$/.test(groupId)


  // Listen to Firestore changes.
  useEffect(() => {

    if (!subscriptionKey || !validGroupId) {
      return
    }

    let active = true

    let current = createInitialState()

    const loaded = {
      group: false,
      members: false,
      items: false,
    }

    const errors = {
      group: null,
      members: null,
      items: null,
    }


    // Send the latest subscription state to React.
    function publish() {

      if (!active) {
        return
      }

      const error =
        errors.group ||
        errors.members ||
        errors.items ||
        null

      current = {
        ...current,

        loading:
          !error &&
          !Object.values(loaded).every(Boolean),

        error,
      }

      setSnapshot({
        key: subscriptionKey,
        ...current,
      })
    }


    // Handle successful subscription updates.
    function handleData(field, value) {

      if (!active) {
        return
      }

      current = {
        ...current,
        [field]: value,
      }

      loaded[field] = true
      errors[field] = null

      publish()
    }


    // Handle Firestore subscription errors.
    function handleError(field, error) {

      if (!active) {
        return
      }

      errors[field] =
        error?.message ||
        'Unable to load the group order.'

      current = {
        ...current,
        [field]: field === 'group' ? null : [],
      }

      loaded[field] = true

      publish()
    }


    // Listen to the main group document.
    const unsubscribeGroup = subscribeToGroupOrder(
      groupId,
      (group) => handleData('group', group),
      (error) => handleError('group', error)
    )


    // Listen to the group members.
    const unsubscribeMembers = subscribeToGroupMembers(
      groupId,
      (members) => handleData('members', members),
      (error) => handleError('members', error)
    )


    // Listen to the shared cart items.
    const unsubscribeItems = subscribeToGroupItems(
      groupId,
      (items) => handleData('items', items),
      (error) => handleError('items', error)
    )


    // Stop listening when the component is removed
    // or the selected group changes.
    return () => {

      active = false

      unsubscribeGroup()
      unsubscribeMembers()
      unsubscribeItems()
    }

  }, [groupId, subscriptionKey, validGroupId])


  // Prevent data from another group being displayed.
  const state =
    subscriptionKey &&
    validGroupId &&
    snapshot?.key === subscriptionKey
      ? snapshot
      : createInitialState()


  const {
    group,
    members,
    items,
  } = state


  // Determine the current user's permissions.
  const isHost =
    Boolean(userUid) &&
    group?.hostUid === userUid

  const isMember =
    Boolean(userUid) &&
    members.some(
      (member) => member.uid === userUid
    )


  // Determine the current group status.
  const isOpen = group?.status === 'open'

  const isSubmitted =
    group?.status === 'submitted'

  const isCancelled =
    group?.status === 'cancelled'


  // Check whether the group data is ready.
  const loading =
    Boolean(subscriptionKey) &&
    validGroupId &&
    state.loading

  const error =
    groupId && !validGroupId
      ? 'Invalid group ID.'
      : state.error ||
        (
          subscriptionKey &&
          !loading &&
          !group
            ? 'Group order does not exist.'
            : null
        )


  // Get the current member's own cart items.
  const myItems = items.filter(
    (item) => item.memberUid === userUid
  )


  // Calculate the payment summary.
  const mySubtotal = calculateMemberSubtotal(
    items,
    userUid
  )

  const groupTotal = calculateGroupTotal(items)

  const totalQuantity =
    calculateTotalQuantity(items)

  const memberBreakdown = getMemberBreakdown(
    members,
    items
  )


  // Determine available user actions.
  const canEditCart =
    !loading &&
    !error &&
    isMember &&
    isOpen

  const canSubmit =
    canEditCart &&
    isHost &&
    items.length > 0 &&
    items.length <= 50

  const canCancel =
    canEditCart &&
    isHost


  // Expose data to the Group Orders interface.
  return {

    // Firestore data.
    group,
    members,
    items,
    myItems,

    // Subscription state.
    loading,
    error,

    // User permissions.
    isHost,
    isMember,
    canEditCart,
    canSubmit,
    canCancel,

    // Group status.
    isOpen,
    isSubmitted,
    isCancelled,

    // Payment summary.
    mySubtotal,
    groupTotal,
    totalQuantity,
    memberBreakdown,
    memberCount: members.length,
  }
}
