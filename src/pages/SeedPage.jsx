
// Shared shop import page for HimalayanSalt.
// Developed by 2417185 - Majdi.

import { useState } from 'react'
import { importShop } from '../services/shopImporter.js'

function SeedPage() {
  const [shop, setShop] = useState(null)
  const [ownerUid, setOwnerUid] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  // Read the selected shop JSON file.
  async function handleFileChange(event) {
    const file = event.target.files?.[0]

    setShop(null)
    setMessage('')

    if (!file) return

    try {
      const content = await file.text()
      const data = JSON.parse(content)

      if (
        !data.id ||
        !data.name ||
        !Array.isArray(data.menu)
      ) {
        throw new Error('Invalid shop JSON file.')
      }

      setShop(data)
    } catch (err) {
      setMessage(`Failed: ${err.message}`)
    }
  }

  // Import the selected shop into Firestore.
  async function handleImport(event) {
    event.preventDefault()

    const form = event.currentTarget

    if (!shop || !ownerUid.trim()) {
      setMessage(
        'Select a shop file and enter the owner UID.'
      )
      return
    }

    setBusy(true)
    setMessage('Importing shop...')

    try {
      const result = await importShop(
        shop,
        ownerUid.trim()
      )

      setMessage(
        `Success: ${result.vendorName} imported with ` +
        `${result.menuCount} menu items. ` +
        'Waiting for admin approval.'
      )

      setShop(null)
      setOwnerUid('')
      form.reset()

    } catch (err) {
      setMessage(`Failed: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card">

      <h2 className="section-title">
        Import Member Shop
      </h2>

      <p className="muted">
        Import a group member's shop and assign its owner.
        Existing shops will not be overwritten.
      </p>

      <form onSubmit={handleImport}>

        <p>
          <label htmlFor="shop-file">
            Shop JSON File
          </label>
        </p>

        <input
          id="shop-file"
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          disabled={busy}
          required
        />

        {shop && (
          <div className="card">
            <h3>{shop.name}</h3>
            <p>Shop ID: {shop.id}</p>
            <p>Location: {shop.location}</p>
            <p>Menu items: {shop.menu.length}</p>
          </div>
        )}

        <p>
          <label htmlFor="owner-uid">
            Firebase Owner UID
          </label>
        </p>

        <input
          id="owner-uid"
          type="text"
          value={ownerUid}
          onChange={(event) =>
            setOwnerUid(event.target.value)
          }
          placeholder="Enter the vendor account UID"
          disabled={busy}
          required
        />

        <p>
          <button
            type="submit"
            className="btn"
            disabled={busy || !shop || !ownerUid.trim()}
          >
            {busy ? 'Importing...' : 'Import Shop'}
          </button>
        </p>

      </form>

      {message && (
        <p role="status">{message}</p>
      )}

    </section>
  )
}

export default SeedPage
