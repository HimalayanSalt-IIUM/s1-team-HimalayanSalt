import { memo } from 'react'

// 2417591: Opening Hours and Sold Out feature.
import { isSoldOut } from '../features/opening-hours/openingHoursLogic.js'
import '../features/opening-hours/openingHours.css'

// WEEK 8 B1: Memoized menu item component.
function MenuItemCard({ item, onAdd }) {
  // Items are available unless explicitly marked false.
  const isAvailable = !isSoldOut(item)

  return (
    <article
      className={
        isAvailable ? 'card menu-card' : 'card menu-card sold-out'
      }
    >
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>

      <p className="tag">{item.category}</p>

      {!isAvailable && (
        <p className="tag tag-sold-out">Sold out</p>
      )}

      <h3>{item.name}</h3>

      {item.description && (
        <p className="muted">{item.description}</p>
      )}

      <p className="price">
        RM {item.price.toFixed(2)}
      </p>

      <button
        type="button"
        className="btn"
        disabled={!isAvailable}
        onClick={() => onAdd(item)}
      >
        {isAvailable ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}

// WEEK 8 B1: Skip unnecessary renders when props are unchanged.
export default memo(MenuItemCard)