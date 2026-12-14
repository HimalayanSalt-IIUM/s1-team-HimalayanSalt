
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import { useState } from 'react'

import {
  updateGroupItemQuantity,
  removeGroupItem,
  submitGroupOrder,
} from './groupOrdersService.js'

import {
  cancelGroupOrder,
} from './groupOrderActions.js'

import {
  calculateItemTotal,
  formatCurrency,
} from './groupOrdersUtils.js'


export default function GroupCart({
  groupId,
  userUid,
  orderState,
}) {

  const {
    items,
    memberBreakdown,
    mySubtotal,
    groupTotal,
    totalQuantity,
    isHost,
    isOpen,
    isSubmitted,
    isCancelled,
    canEditCart,
    canSubmit,
    canCancel,
  } = orderState


  // Checkout form state.
  const [details, setDetails] = useState({
    name: '',
    mahallah: '',
    pickupTime: '',
  })


  // Operation state.
  const [busy, setBusy] = useState(null)

  const [error, setError] = useState('')

  const [notice, setNotice] = useState('')

  const [confirmCancel, setConfirmCancel] =
    useState(false)


  // Execute a group cart operation.
  async function runAction(
    actionId,
    action,
    successMessage
  ) {

    if (busy) {
      return
    }

    setBusy(actionId)
    setError('')
    setNotice('')

    try {

      await action()

      setNotice(successMessage)

    } catch (err) {

      setError(
        err.message ||
        'Unable to complete the operation.'
      )

    } finally {

      setBusy(null)
    }
  }


  // Update the quantity of an owned cart item.
  async function handleQuantityChange(
    item,
    quantity
  ) {

    if (
      !canEditCart ||
      item.memberUid !== userUid ||
      quantity < 1 ||
      quantity > 20
    ) {
      return
    }

    await runAction(

      `quantity-${item.id}`,

      () => updateGroupItemQuantity(
        groupId,
        item.menuItemId,
        quantity
      ),

      'Item quantity updated.'
    )
  }


  // Remove an owned cart item.
  async function handleRemoveItem(item) {

    if (
      !canEditCart ||
      item.memberUid !== userUid
    ) {
      return
    }

    await runAction(

      `remove-${item.id}`,

      () => removeGroupItem(
        groupId,
        item.menuItemId
      ),

      'Item removed from the group cart.'
    )
  }


  // Refresh the item price from the restaurant menu.
  async function handleRefreshPrice(item) {

    if (
      !canEditCart ||
      item.memberUid !== userUid
    ) {
      return
    }

    await runAction(

      `refresh-${item.id}`,

      () => updateGroupItemQuantity(
        groupId,
        item.menuItemId,
        item.qty
      ),

      'Item price refreshed.'
    )
  }


  // Update checkout form fields.
  function handleDetailsChange(event) {

    const { name, value } = event.target

    setDetails((previous) => ({
      ...previous,
      [name]: value,
    }))
  }


  // Submit the combined group order.
  async function handleCheckout(event) {

    event.preventDefault()

    if (!canSubmit || busy) {
      return
    }

    if (
      !details.name.trim() ||
      !details.mahallah.trim() ||
      !details.pickupTime
    ) {

      setError(
        'Please complete all checkout fields.'
      )

      return
    }

    await runAction(

      'checkout',

      () => submitGroupOrder(
        groupId,
        details
      ),

      'Group order submitted successfully.'
    )
  }


  // Cancel an open group order.
  async function handleCancelGroup() {

    if (
      !canCancel ||
      !confirmCancel ||
      busy
    ) {
      return
    }

    await runAction(

      'cancel',

      () => cancelGroupOrder(groupId),

      'Group order cancelled successfully.'
    )

    setConfirmCancel(false)
  }


  return (

    <div className="group-order-cart">


      {/* OPERATION MESSAGES */}

      {error && (

        <div
          className="group-order-error"
          role="alert"
        >
          {error}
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


      {/* SHARED GROUP CART */}

      <section className="group-order-card">

        <h2>Shared Group Cart</h2>

        <p>
          View everyone's food.
          You can only edit your own items.
        </p>


        {items.length === 0 && (

          <div className="group-order-empty">

            <h3>Your group cart is empty</h3>

            <p>
              Add food from the restaurant menu
              to get started.
            </p>

          </div>

        )}


        <div className="group-order-cart-items">

          {items.map((item) => {

            const isMine =
              item.memberUid === userUid

            const editable =
              canEditCart &&
              isMine &&
              !busy

            return (

              <article
                key={item.id}
                className="group-order-cart-item"
              >


                {/* ITEM INFORMATION */}

                <div>

                  <h3>{item.name}</h3>

                  <p className="group-order-hint">

                    Added by {item.memberName}

                    {isMine ? ' (You)' : ''}

                  </p>

                  <p>

                    {formatCurrency(item.price)}
                    {' '}each

                  </p>

                  <strong>

                    {formatCurrency(
                      calculateItemTotal(item)
                    )}

                  </strong>

                </div>


                {/* QUANTITY CONTROLS */}

                <div
                  className="group-order-quantity"
                >

                  <button
                    type="button"
                    className="group-order-secondary"
                    aria-label={`Decrease ${item.name} quantity`}
                    disabled={
                      !editable ||
                      item.qty <= 1
                    }
                    onClick={() =>
                      handleQuantityChange(
                        item,
                        item.qty - 1
                      )
                    }
                  >
                    -
                  </button>


                  <span aria-label="Quantity">

                    {item.qty}

                  </span>


                  <button
                    type="button"
                    className="group-order-secondary"
                    aria-label={`Increase ${item.name} quantity`}
                    disabled={
                      !editable ||
                      item.qty >= 20
                    }
                    onClick={() =>
                      handleQuantityChange(
                        item,
                        item.qty + 1
                      )
                    }
                  >
                    +
                  </button>

                </div>


                {/* ITEM ACTIONS */}

                {isMine && isOpen && (

                  <div
                    className="group-order-item-actions"
                  >

                    <button
                      type="button"
                      className="group-order-secondary"
                      disabled={!editable}
                      onClick={() =>
                        handleRefreshPrice(item)
                      }
                    >
                      Refresh Price
                    </button>

                    <button
                      type="button"
                      className="group-order-danger"
                      disabled={!editable}
                      onClick={() =>
                        handleRemoveItem(item)
                      }
                    >
                      Remove
                    </button>

                  </div>

                )}


                {!isMine && (

                  <p className="group-order-hint">
                    Read only
                  </p>

                )}

              </article>

            )
          })}

        </div>

      </section>


      {/* INDIVIDUAL PAYMENT BREAKDOWN */}

      <section className="group-order-card">

        <h2>Individual Subtotals</h2>

        <p>
          See how much each member needs
          to contribute.
        </p>

        <div className="group-order-breakdown">

          {memberBreakdown.map((member) => (

            <div
              key={member.uid}
              className="group-order-breakdown-item"
            >

              <div>

                <strong>

                  {member.displayName}

                  {member.uid === userUid
                    ? ' (You)'
                    : ''}

                </strong>

                <p className="group-order-hint">

                  {member.totalQuantity} item(s)

                </p>

              </div>

              <strong>

                {formatCurrency(
                  member.subtotal
                )}

              </strong>

            </div>

          ))}

        </div>

      </section>


      {/* GROUP TOTAL */}

      <section className="group-order-card">

        <h2>Order Total</h2>

        <div className="group-order-summary">

          <div
            className="group-order-summary-row"
          >

            <span>Your Subtotal</span>

            <strong>
              {formatCurrency(mySubtotal)}
            </strong>

          </div>


          <div
            className="group-order-summary-row"
          >

            <span>Total Food Quantity</span>

            <strong>{totalQuantity}</strong>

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

      </section>


      {/* HOST CHECKOUT FORM */}

      {isHost && isOpen && (

        <section className="group-order-card">

          <h2>Group Checkout</h2>

          <p>
            Submit one combined order
            to the restaurant.
          </p>


          <form
            className="group-order-checkout"
            onSubmit={handleCheckout}
          >


            <label htmlFor="group-checkout-name">

              Student Name

            </label>

            <input
              id="group-checkout-name"
              className="group-order-input"
              type="text"
              name="name"
              value={details.name}
              onChange={handleDetailsChange}
              placeholder="Enter your name"
              maxLength={100}
              disabled={Boolean(busy)}
              required
            />


            <label htmlFor="group-checkout-mahallah">

              Mahallah

            </label>

            <input
              id="group-checkout-mahallah"
              className="group-order-input"
              type="text"
              name="mahallah"
              value={details.mahallah}
              onChange={handleDetailsChange}
              placeholder="Enter your mahallah"
              maxLength={100}
              disabled={Boolean(busy)}
              required
            />


            <label htmlFor="group-checkout-time">

              Pickup Time

            </label>

            <input
              id="group-checkout-time"
              className="group-order-input"
              type="time"
              name="pickupTime"
              value={details.pickupTime}
              onChange={handleDetailsChange}
              disabled={Boolean(busy)}
              required
            />


            {items.length === 0 && (

              <p className="group-order-hint">

                Add at least one item before
                submitting the order.

              </p>

            )}


            {items.length > 50 && (

              <p className="group-order-error">

                The group cart cannot contain
                more than 50 cart entries.

              </p>

            )}


            <button
              type="submit"
              className="group-order-primary"
              disabled={
                !canSubmit ||
                Boolean(busy)
              }
            >

              {busy === 'checkout'

                ? 'Submitting Order...'

                : `Submit Group Order (${formatCurrency(groupTotal)})`}

            </button>

          </form>

        </section>

      )}


      {/* MEMBER CHECKOUT MESSAGE */}

      {!isHost && isOpen && (

        <section className="group-order-card">

          <h2>Waiting for Host</h2>

          <p>
            Only the group host can submit
            the combined order.
          </p>

        </section>

      )}


      {/* HOST CANCELLATION */}

      {isHost && isOpen && (

        <section className="group-order-card">

          <h2>Cancel Group Order</h2>

          <p>
            Cancelling this group will close
            the shared cart for everyone.
          </p>


          {!confirmCancel ? (

            <button
              type="button"
              className="group-order-danger"
              disabled={
                !canCancel ||
                Boolean(busy)
              }
              onClick={() =>
                setConfirmCancel(true)
              }
            >

              Cancel Group

            </button>

          ) : (

            <div
              className="group-order-confirm"
            >

              <p role="alert">

                Are you sure you want to cancel
                this group order?

              </p>

              <button
                type="button"
                className="group-order-danger"
                disabled={
                  !canCancel ||
                  Boolean(busy)
                }
                onClick={handleCancelGroup}
              >

                {busy === 'cancel'
                  ? 'Cancelling...'
                  : 'Yes, Cancel Group'}

              </button>

              <button
                type="button"
                className="group-order-secondary"
                disabled={Boolean(busy)}
                onClick={() =>
                  setConfirmCancel(false)
                }
              >

                Keep Group Open

              </button>

            </div>

          )}

        </section>

      )}


      {/* CLOSED GROUP INFORMATION */}

      {isSubmitted && (

        <p className="group-order-success">

          This group order has been submitted.
          The shared cart is now read only.

        </p>

      )}


      {isCancelled && (

        <p className="group-order-hint">

          This group order has been cancelled.
          No further changes are allowed.

        </p>

      )}

    </div>
  )
}
