// Feature: opening hours and sold out · 2417591
import { useState } from 'react'

import './openingHours.css'
import { saveOpeningHours } from './openingHours.js'
import {
  buildOpenHours,
  parseOpenHours,
  toTimeInput,
  validateOpenHours,
} from './openingHoursLogic.js'

export default function OpeningHoursEditor({ vendor }) {
  const saved = parseOpenHours(vendor.openHours)

  const [openTime, setOpenTime] = useState(saved ? toTimeInput(saved.open) : '')
  const [closeTime, setCloseTime] = useState(saved ? toTimeInput(saved.close) : '')

  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saveError, setSaveError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    setMessage('')
    setSaveError('')

    const result = validateOpenHours(openTime, closeTime)
    setErrors(result.errors)

    if (!result.valid) return

    setBusy(true)

    try {
      await saveOpeningHours(vendor.id, buildOpenHours(openTime, closeTime))
      setMessage('Opening hours saved. Students can see them now.')
    } catch (err) {
      setSaveError(`Could not save opening hours: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      className="card form opening-hours-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <h3>Opening hours</h3>

      <p className="muted">
        Students see these hours on your shop card and menu page.
        Shows as closed outside these hours, even if the switch
        above is on.
      </p>

      <p className="tag">Now showing: {vendor.openHours || 'Not set'}</p>

      <div className="opening-hours-row">
        <label>
          Opens
          <input
            type="time"
            value={openTime}
            onChange={(event) => setOpenTime(event.target.value)}
            aria-invalid={Boolean(errors.open)}
          />
          {errors.open && (
            <span className="field-error" role="alert">{errors.open}</span>
          )}
        </label>

        <label>
          Closes
          <input
            type="time"
            value={closeTime}
            onChange={(event) => setCloseTime(event.target.value)}
            aria-invalid={Boolean(errors.close)}
          />
          {errors.close && (
            <span className="field-error" role="alert">{errors.close}</span>
          )}
        </label>
      </div>

      {saveError && <p className="field-error" role="alert">{saveError}</p>}
      {message && <p className="opening-hours-saved" role="status">{message}</p>}

      <button type="submit" className="btn" disabled={busy}>
        {busy ? 'Saving...' : 'Save opening hours'}
      </button>
    </form>
  )
}