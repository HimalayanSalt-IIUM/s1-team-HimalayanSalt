
// Feature: Group Orders
// Developer: Majdi
// Matric Number: 2417185

import { useState } from 'react'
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

  async function handleCreate() {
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
              disabled={busy}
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
              disabled={busy}
            />

            <button
              className="group-order-primary"
              disabled={busy || !code.trim()}
            >
              Join Group
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
