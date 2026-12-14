
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import { useState } from 'react'
import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router'

import {
  createGroupOrder,
  joinGroupOrder,
} from './groupOrdersService.js'


export default function GroupOrdersPage() {

  const navigate = useNavigate()

  const [searchParams] = useSearchParams()

  // Get the selected restaurant from the URL.
  const shopId = searchParams.get('shopId')

  const [invitationCode, setInvitationCode] =
    useState('')

  const [busy, setBusy] = useState(null)

  const [error, setError] = useState('')


  // Create a new group order.
  async function handleCreateGroup() {

    if (!shopId || busy) {
      return
    }

    setBusy('create')
    setError('')

    try {

      const groupId = await createGroupOrder(
        shopId
      )

      // Open the newly created group room.
      navigate(`/group-orders/${groupId}`)

    } catch (err) {

      setError(
        err.message ||
        'Unable to create the group order.'
      )

    } finally {

      setBusy(null)
    }
  }


  // Join an existing group order.
  async function handleJoinGroup(event) {

    event.preventDefault()

    if (busy) {
      return
    }

    const code = invitationCode
      .trim()
      .toUpperCase()

    if (!/^[A-F0-9]{32}$/.test(code)) {

      setError(
        'Please enter a valid invitation code.'
      )

      return
    }

    setBusy('join')
    setError('')

    try {

      const groupId = await joinGroupOrder(
        code
      )

      // Open the joined group room.
      navigate(`/group-orders/${groupId}`)

    } catch (err) {

      setError(
        err.message ||
        'Unable to join this group order.'
      )

    } finally {

      setBusy(null)
    }
  }


  return (

    <main className="group-orders-page">

      <header className="group-orders-header">

        <Link to="/">
          Back to restaurants
        </Link>

        <h1>Group Orders</h1>

        <p>
          Order together, share your cart,
          and split the total with your friends.
        </p>

      </header>


      {/* Display operation errors. */}

      {error && (

        <div
          className="group-order-error"
          role="alert"
        >
          {error}
        </div>

      )}


      <div className="group-order-options">


        {/* Create a new group. */}

        <section className="group-order-card">

          <h2>Create a Group</h2>

          <p>
            Start a group order and invite your
            friends to add their own food.
          </p>

          {shopId ? (

            <button
              type="button"
              className="group-order-primary"
              disabled={Boolean(busy)}
              onClick={handleCreateGroup}
            >

              {busy === 'create'
                ? 'Creating group...'
                : 'Create Group Order'}

            </button>

          ) : (

            <>

              <p className="group-order-hint">
                Select a restaurant before
                creating a group order.
              </p>

              <Link
                to="/"
                className="group-order-primary"
              >
                Browse Restaurants
              </Link>

            </>

          )}

        </section>


        {/* Join an existing group. */}

        <section className="group-order-card">

          <h2>Join a Group</h2>

          <p>
            Enter the invitation code shared
            by your friend.
          </p>

          <form onSubmit={handleJoinGroup}>

            <label htmlFor="invitation-code">

              Invitation Code

            </label>

            <input
              id="invitation-code"
              className="group-order-input"
              type="text"
              value={invitationCode}
              onChange={(event) =>
                setInvitationCode(
                  event.target.value.toUpperCase()
                )
              }
              placeholder="Paste invitation code"
              maxLength={32}
              autoComplete="off"
              spellCheck={false}
              disabled={Boolean(busy)}
              required
            />

            <button
              type="submit"
              className="group-order-primary"
              disabled={
                Boolean(busy) ||
                !invitationCode.trim()
              }
            >

              {busy === 'join'
                ? 'Joining group...'
                : 'Join Group Order'}

            </button>

          </form>

        </section>

      </div>


      {/* Explain the group ordering process. */}

      <section className="group-order-guide">

        <h2>How It Works</h2>

        <ol>

          <li>
            Choose a restaurant and create a group.
          </li>

          <li>
            Share the invitation code with friends.
          </li>

          <li>
            Everyone adds their own food.
          </li>

          <li>
            Review individual subtotals
            and the group total.
          </li>

          <li>
            The host submits the combined order.
          </li>

        </ol>

      </section>

    </main>
  )
}
