// Feature: ratings and reviews · 2418979
// Two small star components used across the feature:
//   StarDisplay: shows a rating (supports decimals like 4.3)
//   StarInput:   lets the student choose 1 to 5 stars

import { useEffect, useState } from 'react'
import './ratings.css'

// Read-only stars. A value of 4.3 fills 86% of the five stars.
export function StarDisplay({ value }) {
  const percent = Math.max(0, Math.min(5, value)) * 20

  return (
    <span
      className="stars"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      <span aria-hidden="true">★★★★★</span>
      <span
        className="stars-fill"
        aria-hidden="true"
        style={{ width: `${percent}%` }}
      >
        ★★★★★
      </span>
    </span>
  )
}

// Clickable stars built from radio buttons, so the keyboard
// (arrow keys) and screen readers work without extra code.
export function StarInput({ name, value, onChange, disabled }) {

  // The star the mouse is over, used as a live preview.
  const [hover, setHover] = useState(0)

  const shown = hover || value

  const [labels, setLabels] = useState({})

  useEffect(() => {
    fetch('/data/ratings.json')
      .then((res) => res.json())
      .then((data) => setLabels(data.labels))
      .catch(() => setLabels({}))
  }, [])

  return (
    <fieldset className="star-input" disabled={disabled}>
      <legend>Your rating</legend>

      <div
        className="star-input-row"
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="star-choice">
            <input
              type="radio"
              id={`${name}-${n}`}
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
            />
            <label
              htmlFor={`${name}-${n}`}
              className={n <= shown ? 'on' : ''}
              onMouseEnter={() => setHover(n)}
            >
              <span aria-hidden="true">★</span>
              <span className="sr-only">
                {n} {n === 1 ? 'star' : 'stars'}
              </span>
            </label>
          </span>
        ))}

        <span className="star-hint" aria-live="polite">
          {shown ? labels[shown] ?? `${shown} of 5` : 'Tap a star'}
        </span>
      </div>
    </fieldset>
  )
}
