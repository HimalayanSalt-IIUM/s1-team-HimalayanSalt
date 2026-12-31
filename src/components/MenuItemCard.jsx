import { memo } from 'react'

// WEEK 8 B1: Memoized menu item component.
function MenuItemCard({ item, onAdd }) {
  // Items are available unless explicitly marked false.
  const isAvailable = item.available !== false

  return (
    <article className="card menu-card">
      <div className="thumb" aria-hidden="true">
        {item.name.charAt(0)}
      </div>

      <p className="tag">{item.category}</p>

      //--------------2412921: Allergen-Halal Tag Feature---------------
     {tags.length > 0 && (
        <div className="tag-list" aria-label="Dietary and allergen tags">
          {tags.map((tag) => {
            const modifier =
              tag === 'Halal'
                ? 'badge-halal'
                : tag === 'Non-Halal'
                  ? 'badge-non-halal'
                  : 'badge-allergen'
            return (
              <span key={tag} className={`badge ${modifier}`}>
                {tag}
              </span>
            )
          })}
        </div>
      )}     
      //----------------------------------------------------------------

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
