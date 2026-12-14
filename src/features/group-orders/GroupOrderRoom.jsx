
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'

import {
  collection,
  onSnapshot,
} from 'firebase/firestore'

import { db, auth } from '../../firebase.js'

import { useGroupOrder } from './useGroupOrder.js'

import {
  addGroupItem,
} from './groupOrdersService.js'

import {
  formatCurrency,
} from './groupOrdersUtils.js'


export default function GroupOrderRoom() {

  const { groupId } = useParams()

  // This page will be placed inside ProtectedRoute.
  const userUid = auth.currentUser?.uid

  // Retrieve real-time group information.
  const {
    group,
    members,
    myItems,
    loading,
    error,
    isHost,
    isOpen,
    isSubmitted,
    isCancelled,
    canEditCart,
    mySubtotal,
    groupTotal,
    totalQuantity,
    memberCount,
  } = useGroupOrder(groupId, userUid)


  // Restaurant menu state.
  const [menuSnapshot, setMenuSnapshot] =
    useState(null)

  // Operation state.
  const [busy, setBusy] = useState(null)

  const [actionError, setActionError] =
    useState('')

  const [notice, setNotice] = useState('')

  const shopId = group?.shopId


  // Subscribe to the selected restaurant menu.
  useEffect(() => {

    if (!shopId || !userUid || error) {
      return
    }

    const menuRef = collection(
      db,
      'vendors',
      shopId,
      'menu'
    )

    const unsubscribe = onSnapshot(

      menuRef,

      (snapshot) => {

        const menu = snapshot.docs.map(
          (document) => ({
            ...document.data(),
            id: document.id,
          })
        )

        menu.sort((a, b) =>
          String(a.name).localeCompare(
            String(b.name)
          )
        )

        setMenuSnapshot({
          shopId,
          userUid,
          menu,
          error: null,
        })
      },

      (err) => {

        setMenuSnapshot({
          shopId,
          userUid,
          menu: [],
          error:
            err.message ||
            'Unable to load the restaurant menu.',
        })
      }
    )

    return unsubscribe

  }, [shopId, userUid, error])


  // Prevent an old restaurant menu from appearing.
  const currentMenu =
    menuSnapshot?.shopId === shopId &&
    menuSnapshot?.userUid === userUid
      ? menuSnapshot
      : null

  const menu = currentMenu?.menu ?? []

  const menuLoading =
    Boolean(shopId) &&
    !currentMenu

  const menuError = currentMenu?.error


  // Copy the invitation code.
  async function handleCopyCode() {

    setActionError('')
    setNotice('')

    try {

      await navigator.clipboard.writeText(
        groupId
      )

      setNotice('Invitation code copied.')

    } catch {

      setActionError(
        'Unable to copy automatically. ' +
        'Please copy the invitation code manually.'
      )
    }
  }


  // Add food to the current member's cart.
  async function handleAddItem(menuItemId) {

    if (!canEditCart || busy) {
      return
    }

    setBusy(menuItemId)
    setActionError('')
    setNotice('')

    try {

      await addGroupItem(
        groupId,
        menuItemId
      )

      setNotice('Item added to your group cart.')

    } catch (err) {

      setActionError(
        err.message ||
        'Unable to add this item.'
      )

    } finally {

      setBusy(null)
    }
  }


  // Authentication state.
  if (!userUid) {

    return (

      <main className="group-orders-page">

        <h1>Group Orders</h1>

        <p>Please log in to continue.</p>

        <Link to="/login">
          Log In
        </Link>

      </main>
    )
  }


  // Display the loading state.
  if (loading) {

    return (

      <main className="group-orders-page">

        <p role="status">
          Loading group order...
        </p>

      </main>
    )
  }


  // Display unavailable or inaccessible groups.
  if (error || !group) {

    return (

      <main className="group-orders-page">

        <h1>Group Orders</h1>

        <div
          className="group-order-error"
          role="alert"
        >

          {error || 'Group order not found.'}

        </div>

        <Link
          to="/group-orders"
          className="group-order-primary"
        >
          Back to Group Orders
        </Link>

      </main>
    )
  }


  return (

    <main className="group-orders-page">


      {/* GROUP HEADER */}

      <header className="group-orders-header">

        <Link to="/group-orders">
          Back to Group Orders
        </Link>

        <h1>{group.shopName}</h1>

        <p>Group Order Room</p>

        <div className="group-order-meta">

          <span
            className={
              `group-order-status ${group.status}`
            }
          >
            {group.status.toUpperCase()}
          </span>

          <span>
            {memberCount} member(s)
          </span>

          <span>
            {isHost ? 'Host' : 'Member'}
          </span>

        </div>

      </header>


      {/* GROUP STATUS MESSAGES */}

      {isSubmitted && (

        <section className="group-order-card">

          <h2>Order Submitted</h2>

          <p>
            The group order has been sent
            to the restaurant.
          </p>

          {group.orderId && (

            <p>
              Order ID: {group.orderId}
            </p>

          )}

          {isHost && (

            <Link
              to="/orders"
              className="group-order-primary"
            >
              View My Orders
            </Link>

          )}

        </section>

      )}


      {isCancelled && (

        <section className="group-order-card">

          <h2>Group Cancelled</h2>

          <p>
            This group order has been cancelled
            by the host.
          </p>

        </section>

      )}


      {/* OPERATION MESSAGES */}

      {actionError && (

        <div
          className="group-order-error"
          role="alert"
        >
          {actionError}
        </div>

      )}


      {notice && (

        <div
          className="group-order-success"
          role="status"
        >
          {notice}
        </div>

      )}


      {/* INVITATION CODE */}

      {isOpen && (

        <section className="group-order-card">

          <h2>Invite Your Friends</h2>

          <p>
            Share this invitation code with
            friends who want to join.
          </p>

          <label htmlFor="group-invitation-code">
            Invitation Code
          </label>

          <div className="group-order-invite">

            <input
              id="group-invitation-code"
              className="group-order-input"
              value={groupId}
              readOnly
              onFocus={(event) =>
                event.target.select()
              }
            />

            <button
              type="button"
              className="group-order-primary"
              onClick={handleCopyCode}
            >
              Copy Code
            </button>

          </div>

        </section>

      )}


      {/* GROUP MEMBERS */}

      <section className="group-order-card">

        <h2>Group Members ({memberCount})</h2>

        <div className="group-order-members">

          {members.map((member) => (

            <div
              key={member.uid}
              className="group-order-member"
            >

              <div>

                <strong>
                  {member.displayName}
                </strong>

                {member.uid === userUid && (

                  <span> (You)</span>

                )}

              </div>

              <span className="group-order-hint">

                {member.uid === group.hostUid
                  ? 'Host'
                  : 'Member'}

              </span>

            </div>

          ))}

        </div>

      </section>


      {/* RESTAURANT MENU */}

      {isOpen && (

        <section className="group-order-card">

          <h2>Restaurant Menu</h2>

          <p>
            Choose food to add to your
            own group cart.
          </p>


          {menuLoading && (

            <p role="status">
              Loading restaurant menu...
            </p>

          )}


          {menuError && (

            <div
              className="group-order-error"
              role="alert"
            >
              {menuError}
            </div>

          )}


          {!menuLoading &&
            !menuError &&
            menu.length === 0 && (

              <p>
                No menu items available.
              </p>

          )}


          <div className="group-order-menu">

            {menu.map((item) => {

              const validPrice =
                Number.isFinite(item.price) &&
                item.price >= 0

              const available =
                item.available === true &&
                validPrice

              const myQuantity =
                myItems.find(
                  (line) =>
                    line.menuItemId === item.id
                )?.qty ?? 0

              return (

                <article
                  key={item.id}
                  className="group-order-menu-item"
                >

                  <div>

                    <h3>{item.name}</h3>

                    {item.description && (

                      <p>{item.description}</p>

                    )}

                    <strong>

                      {validPrice
                        ? formatCurrency(item.price)
                        : 'Price unavailable'}

                    </strong>

                    {myQuantity > 0 && (

                      <p className="group-order-hint">

                        In your cart: {myQuantity}

                      </p>

                    )}

                  </div>


                  <button
                    type="button"
                    className="group-order-primary"
                    disabled={
                      !canEditCart ||
                      !available ||
                      Boolean(busy) ||
                      myQuantity >= 20
                    }
                    onClick={() =>
                      handleAddItem(item.id)
                    }
                  >

                    {!available
                      ? 'Unavailable'
                      : busy === item.id
                        ? 'Adding...'
                        : myQuantity >= 20
                          ? 'Limit Reached'
                          : 'Add to Group'}

                  </button>

                </article>

              )
            })}

          </div>

        </section>

      )}


      {/* GROUP ORDER SUMMARY */}

      <section className="group-order-card">

        <h2>Group Order Summary</h2>

        <div className="group-order-summary">

          <div className="group-order-summary-row">

            <span>Your Subtotal</span>

            <strong>
              {formatCurrency(mySubtotal)}
            </strong>

          </div>


          <div className="group-order-summary-row">

            <span>Total Food Quantity</span>

            <strong>
              {totalQuantity}
            </strong>

          </div>


          <div
            className={
              'group-order-summary-row group-order-total'
            }
          >

            <span>Group Total</span>

            <strong>
              {formatCurrency(groupTotal)}
            </strong>

          </div>

        </div>

        {isOpen && (

          <p className="group-order-hint">

            {isHost
              ? 'You are responsible for submitting the group order.'
              : 'Only the host can submit the group order.'}

          </p>

        )}

      </section>

    </main>
  )
}
