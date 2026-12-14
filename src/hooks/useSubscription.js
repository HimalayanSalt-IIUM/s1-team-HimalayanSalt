
import { useEffect, useState } from 'react'

// A reusable hook for Firestore real-time subscriptions.
// Supports service functions requiring zero or one argument,
// which covers all the subscriptions in Lab 7.
export function useSubscription(subscribe, deps, initial = null) {

  // Determine whether the subscription requires an argument.
  const hasArg = deps.length > 0
  const arg = deps[0]

  // Store the result together with its subscription identity.
  const [result, setResult] = useState(null)

  // Wait until the required argument is available.
  const ready = !hasArg || arg != null

  useEffect(() => {

    // Do not subscribe until the required argument exists.
    if (!ready) return

    let active = true

    // Handle successful Firestore updates.
    function handleData(value) {
      if (!active) return

      setResult({
        subscribe,
        hasArg,
        arg,
        data: value,
        error: null,
      })
    }

    // Handle Firestore subscription errors.
    function handleError(err) {
      if (!active) return

      setResult({
        subscribe,
        hasArg,
        arg,
        data: null,
        error: err.message,
      })
    }

    // Start the appropriate Firestore subscription.
    const unsubscribe = hasArg
      ? subscribe(arg, handleData, handleError)
      : subscribe(handleData, handleError)

    // Stop listening when the component unmounts
    // or when the subscription changes.
    return () => {
      active = false
      unsubscribe()
    }

  }, [subscribe, hasArg, arg, ready])

  // Check whether the result belongs to the current subscription.
  const isCurrent =
    ready &&
    result !== null &&
    result.subscribe === subscribe &&
    result.hasArg === hasArg &&
    Object.is(result.arg, arg)

  // Derive loading, data and error without extra state updates.
  return {
    data: isCurrent ? result.data ?? initial : initial,
    loading: !isCurrent,
    error: isCurrent ? result.error : null,
  }
}
