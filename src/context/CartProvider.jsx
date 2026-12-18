import { useCallback, useMemo } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

import { isSoldOut } from '../features/opening-hours/openingHoursLogic.js'

// CartProvider manages the shared shopping cart.
// Completed orders are stored in Cloud Firestore.
// WEEK 8 B1: Optimize callbacks and Context value.
export function CartProvider({ children }) {

  // Store cart items in localStorage so they survive page refreshes.
  const [cart, setCart] = useLocalStorage('campuseats-cart', [])

  // Add a menu item to the shopping cart.
  const addToCart = useCallback((item) => {

    // Do not add missing or unavailable menu items.
    if (!item || isSoldOut(item)) return

    // Validate required vendor information before adding an item.
    // Firestore requires vendorId and vendorName when placing orders.
    if (!item.id || !item.vendorId || !item.vendorName) {
      console.error(
        'Invalid menu item: missing required information',
        item
      )

      window.alert(
        'This item is missing vendor information. Please reopen the vendor page and try again.'
      )

      return
    }

    setCart((previousCart) => {

      // Check whether the item already exists in the cart.
      const existingItem = previousCart.find(
        (line) => line.item.id === item.id
      )

      // Increase quantity and refresh existing item data.
      if (existingItem) {
        return previousCart.map((line) =>
          line.item.id === item.id
            ? { ...line, item, qty: line.qty + 1 }
            : line
        )
      }

      // Otherwise, add the item as a new cart line.
      return [...previousCart, { item, qty: 1 }]
    })

  }, [setCart])

  // Increase or decrease the quantity of a cart item.
  const changeQty = useCallback((itemId, delta) => {

    setCart((previousCart) =>
      previousCart
        .map((line) =>
          line.item.id === itemId
            ? { ...line, qty: line.qty + delta }
            : line
        )
        // Remove the item when its quantity reaches zero.
        .filter((line) => line.qty > 0)
    )

  }, [setCart])

  // Completely remove an item from the shopping cart.
  const removeFromCart = useCallback((itemId) => {

    setCart((previousCart) =>
      previousCart.filter(
        (line) => line.item.id !== itemId
      )
    )

  }, [setCart])

  // WEEK 8 TODO 1:
  // Memoize clearCart to preserve its function reference.
  const clearCart = useCallback(() => {

    setCart([])

  }, [setCart])

  // WEEK 8 B1:
  // Recalculate the shared Context value only when dependencies change.
  const contextValue = useMemo(() => {

    // Calculate the total quantity of all items.
    const count = cart.reduce(
      (sum, line) => sum + line.qty,
      0
    )

    // Calculate the total price from the cart state.
    const total = cart.reduce(
      (sum, line) => sum + line.item.price * line.qty,
      0
    )

    // Share cart data and functions.
    return {
      cart,
      count,
      total,
      addToCart,
      changeQty,
      removeFromCart,
      clearCart,
    }

  }, [
    cart,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
  ])

  // Make the shared cart available to all child components.
  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  )
}