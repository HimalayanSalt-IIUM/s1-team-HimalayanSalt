// Feature: Vendor Insights · 2411761
// Custom hook: tells the page if the browser is online or offline.

import { useEffect, useState } from 'react'

export function useOnline() {
  // Start with what the browser says right now.
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    function update() {
      setOnline(navigator.onLine)
    }

    // The browser fires these when the connection changes.
    window.addEventListener('online', update)
    window.addEventListener('offline', update)

    // Stop listening when the page closes.
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  return online
}