// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { collection, onSnapshot } from 'firebase/firestore'
import { auth, db } from '../../firebase.js'
import { useGroupOrder } from './useGroupOrder.js'
import { formatCurrency } from './groupOrdersUtils.js'

// Integration with Opening Hours and Sold Out.
import { isSoldOut } from '../opening-hours/openingHoursLogic.js'

import {
  addGroupItem,
  updateGroupItemQuantity,
  removeGroupItem,
  submitGroupOrder,
} from './groupOrdersService.js'

export default function GroupOrderRoom() {
  const { groupId } = useParams()
  const userUid = auth.currentUser?.uid

  const {
    group,
    items,
    loading,
    error,
    isHost,
    isOpen,
    canEditCart,
    canSubmit,
    groupTotal,
  } = useGroupOrder(groupId, userUid)

  const [menuState, setMenuState] = useState({
    key: '',
    items: [],
    error: '',
  })

  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const shopId = group?.shopId
  const menuKey = `${groupId}:${shopId}:${userUid}`

  const menu = menuState.key === menuKey
    ? menuState.items
    : []

  // Listen to the restaurant menu.
  useEffect(() => {
    if (!shopId || !userUid || !isOpen) return

    return onSnapshot(
      collection(db, 'vendors', shopId, 'menu'),
      (snapshot) => {
        setMenuState({
          key: menuKey,
          items: snapshot.docs.map((item) => ({
            ...item.data(),
            id: item.id,
          })),
          error: '',
        })
      },
      (err) => {
        setMenuState({
          key: menuKey,
          items: [],
          error: err.message,
        })
      }
    )
  }, [shopId, userUid, isOpen, menuKey])

  // Handle Firestore actions.
  async function runAction(action) {
    setBusy(true)
    setActionError('')
    setMessage('')

    try {
      await action()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function copyCode() {
    await runAction(async () => {
      await navigator.clipboard.writeText(groupId)
      setMessage('Invitation code copied!')
    })
  }

  function handleCheckout(event) {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    runAction(() =>
      submitGroupOrder(groupId, {
        name: form.get('name'),
        mahallah: form.get('mahallah'),
        pickupTime: form.get('pickupTime'),
      })
    )
  }

  if (loading) return <p>Loading group order...</p>

  if (error || !group) {
    return (
      <section className="group-orders-page">
        <Link to="/group-orders">← Group Orders</Link>
        <p className="group-order-error">
          {error?.message || error || 'Group not found.'}
        </p>
      </section>
    )
  }

  return (
    <section className="group-orders-page">
      <Link to="/group-orders">← Group Orders</Link>

      <h1>{group.shopName}</h1>

      <p>
        Group Order · {isHost ? 'Host' : 'Member'}
      </p>

      {actionError && (
        <p className="group-order-error" role="alert">
          {actionError}
        </p>
      )}

      {message && (
        <p className="group-order-success">{message}</p>
      )}

      {!isOpen && (
        <div className="group-order-card">
          <h2>
            {group.status === 'submitted'
              ? 'Order Submitted'
              : 'Group Closed'}
          </h2>

          {isHost && group.status === 'submitted' && (
            <Link to="/orders">View My Orders</Link>
          )}
        </div>
      )}

      {isOpen && (
        <>
          {/* Invite friends */}
          <div className="group-order-card">
            <h2>Invite Friends</h2>

            <div className="group-order-invite">
              <input
                className="group-order-input"
                aria-label="Invitation code"
                value={groupId}
                readOnly
              />

              <button
                className="group-order-secondary"
                onClick={copyCode}
                disabled={busy}
              >
                Copy Code
              </button>
            </div>
          </div>

          {/* Restaurant menu */}
          <div className="group-order-card">
            <h2>Menu</h2>

            {menuState.key === menuKey && menuState.error && (
              <p className="group-order-error">
                {menuState.error}
              </p>
            )}

            {menuState.key !== menuKey && (
              <p>Loading menu...</p>
            )}

            <div className="group-order-menu">
              {menu.map((item) => (
                <div
                  key={item.id}
                  className="group-order-menu-item"
                >
                  <h3>{item.name}</h3>

                  <p>{formatCurrency(item.price)}</p>

                  <button
                    className="group-order-primary"
                    disabled={
                      busy ||
                      !canEditCart ||
                      item.available !== true ||
                      isSoldOut(item)
                    }
                    onClick={() =>
                      runAction(() =>
                        addGroupItem(groupId, item.id)
                      )
                    }
                  >
                    {isSoldOut(item)
                      ? 'Sold Out'
                      : item.available !== true
                        ? 'Unavailable'
                        : 'Add to Group'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Shared cart */}
      <div className="group-order-card">
        <h2>Group Cart</h2>

        {items.length === 0 && (
          <p>No items added yet.</p>
        )}

        {items.map((item) => (
          <div
            key={item.id}
            className="group-order-cart-item"
          >
            <div>
              <h3>{item.name} × {item.qty}</h3>

              <p>
                {item.memberName}
                {item.memberUid === userUid ? ' (You)' : ''}
              </p>

              <strong>
                {formatCurrency(item.price * item.qty)}
              </strong>
            </div>

            {canEditCart && item.memberUid === userUid && (
              <div className="group-order-quantity">
                <button
                  className="group-order-secondary"
                  disabled={busy}
                  aria-label={`Decrease ${item.name} quantity`}
                  onClick={() =>
                    runAction(() =>
                      item.qty === 1
                        ? removeGroupItem(groupId, item.menuItemId)
                        : updateGroupItemQuantity(
                            groupId,
                            item.menuItemId,
                            item.qty - 1
                          )
                    )
                  }
                >
                  −
                </button>

                <span>{item.qty}</span>

                <button
                  className="group-order-secondary"
                  disabled={busy || item.qty >= 20}
                  aria-label={`Increase ${item.name} quantity`}
                  onClick={() =>
                    runAction(() =>
                      updateGroupItemQuantity(
                        groupId,
                        item.menuItemId,
                        item.qty + 1
                      )
                    )
                  }
                >
                  +
                </button>

                <button
                  className="group-order-secondary"
                  disabled={busy}
                  onClick={() =>
                    runAction(() =>
                      removeGroupItem(groupId, item.menuItemId)
                    )
                  }
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        ))}

        <div className="group-order-summary-row group-order-total">
          <strong>Total</strong>
          <strong>{formatCurrency(groupTotal)}</strong>
        </div>
      </div>

      {/* Only the host can submit the group order. */}
      {isHost && isOpen && (
        <div className="group-order-card">
          <h2>Checkout</h2>

          <form
            className="group-order-checkout"
            onSubmit={handleCheckout}
          >
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              className="group-order-input"
              defaultValue={auth.currentUser?.displayName || ''}
              maxLength={100}
              required
            />

            <label htmlFor="mahallah">Mahallah</label>
            <input
              id="mahallah"
              name="mahallah"
              className="group-order-input"
              placeholder="Enter your mahallah"
              maxLength={100}
              required
            />

            <label htmlFor="pickupTime">Pickup Time</label>
            <input
              id="pickupTime"
              name="pickupTime"
              className="group-order-input"
              type="time"
              required
            />

            <button
              className="group-order-primary"
              disabled={busy || !canSubmit}
            >
              Place Group Order
            </button>
          </form>
        </div>
      )}
    </section>
  )
}