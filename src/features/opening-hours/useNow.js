// Feature: opening hours and sold out · 2417591
// Refreshes the time every minute so "Open now" changes to "Closed" by itself.
import { useEffect, useState } from 'react'

export function useNow(intervalMs = 60000) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)

    return () => clearInterval(timer)
  }, [intervalMs])

  return now
}