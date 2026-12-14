import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MenuItemCard from '../components/MenuItemCard.jsx'

// Sample menu item used only for automated testing.
const item = {
  id: 'x1',
  name: 'Nasi Lemak Ayam',
  description: 'Coconut rice',
  price: 7.5,
  category: 'Rice',
  available: true,
}

// WEEK 8 B2: Component tests for MenuItemCard.
describe('MenuItemCard', () => {

  // Test 1: Display the food name and formatted price.
  it('shows the name and the price with two decimals', () => {

    render(
      <MenuItemCard
        item={item}
        onAdd={() => {}}
      />
    )

    expect(
      screen.getByText('Nasi Lemak Ayam')
    ).toBeInTheDocument()

    expect(
      screen.getByText('RM 7.50')
    ).toBeInTheDocument()
  })

  // Test 2: Verify the Add to cart button.
  it('calls onAdd with the item when Add to cart is clicked', async () => {

    // Create a mock function that records its calls.
    const onAdd = vi.fn()

    render(
      <MenuItemCard
        item={item}
        onAdd={onAdd}
      />
    )

    // Simulate a real user clicking the button.
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Add to cart',
      })
    )

    // Verify that the correct item was passed to onAdd.
    expect(onAdd).toHaveBeenCalledWith(item)
  })

  // WEEK 8 TODO 3:
  // Test 3: Prevent users from adding sold-out food.
  it('disables the button when the item is sold out', () => {

    render(
      <MenuItemCard
        item={{
          ...item,
          available: false,
        }}
        onAdd={() => {}}
      />
    )

    expect(
      screen.getByRole('button', {
        name: 'Sold out',
      })
    ).toBeDisabled()
  })
})