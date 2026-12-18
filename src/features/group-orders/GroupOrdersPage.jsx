
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import {
  createGroupOrder,
  joinGroupOrder,
} from './groupOrdersService.js'

export default function GroupOrdersPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const shopId = params.get('shopId')

  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Offline protection - 2417185
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    function updateConnection() {
      setIsOnline(navigator.onLine)
    }

    window.addEventListener('online', updateConnection)
    window.addEventListener('offline', updateConnection)

    updateConnection()

    return () => {
      window.removeEventListener('online', updateConnection)
      window.removeEventListener('offline', updateConnection)
    }
  }, [])

  async function handleCreate() {
    if (!navigator.onLine) {
      setError('Please reconnect to create a group order.')
      return
    }

    if (busy) return

    setBusy(true)
    setError('')

    try {
      const groupId = await createGroupOrder(shopId)
      navigate(`/group-orders/${groupId}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleJoin(event) {
    event.preventDefault()

    if (!navigator.onLine) {
      setError('Please reconnect to join a group order.')
      return
    }

    if (busy) return

    setBusy(true)
    setError('')

    try {
      const groupId = await joinGroupOrder(code)
      navigate(`/group-orders/${groupId}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="group-orders-page">
      <Link to="/">← Back to vendors</Link>

      <h1>Group Orders</h1>
      <p>Order food together with your friends.</p>

      {!isOnline && (
        <p className="group-order-error" role="status">
          You are offline. Connect to the internet to create
          or join a group order.
        </p>
      )}

      {error && (
        <p className="group-order-error" role="alert">
          {error}
        </p>
      )}

      <div className="group-order-options">
        <div className="group-order-card">
          <h2>Create Group</h2>
          <p>Start an order and invite your friends.</p>

          {shopId ? (
            <button
              className="group-order-primary"
              onClick={handleCreate}
              disabled={!isOnline || busy}
            >
              Create Group
            </button>
          ) : (
            <Link to="/" className="group-order-primary">
              Choose Restaurant
            </Link>
          )}
        </div>

        <div className="group-order-card">
          <h2>Join Group</h2>

          <form onSubmit={handleJoin}>
            <label htmlFor="group-code">
              Invitation Code
            </label>

            <input
              id="group-code"
              className="group-order-input"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter group code"
              required
              disabled={!isOnline || busy}
            />

            <button
              className="group-order-primary"
              disabled={!isOnline || busy || !code.trim()}
            >
              Join Group
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
