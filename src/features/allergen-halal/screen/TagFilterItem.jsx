import MenuItemCard from '../../../components/MenuItemCard.jsx'

function TagFilterItem({ items, selectedTag, loading, error, isOfflineData, onAdd }) {
  if (loading) return <p className="muted">Loading {selectedTag} items...</p>

  if (error && (!Array.isArray(items) || items.length === 0)) {
    return <p className="muted">{error}</p>
  }

  if (!Array.isArray(items) || items.length === 0) {
    return <p className="muted">No menu items match "{selectedTag}".</p>
  }

  const handleAddItem = (item) => {
    if (!onAdd) return
    onAdd({
      id: item.id,
      vendorId: item.vendorId,
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.price,
      available: item.available,
      tags: item.tags,
    })
  }

  return (
    <section aria-label="Filtered menu items">
      {isOfflineData && (
        <p className="muted">Showing cached offline menu items for "{selectedTag}".</p>
      )}
      <div className="menu-grid">
        {items.map((item) => (
          <MenuItemCard key={item.id} item={item} onAdd={handleAddItem} />
        ))}
      </div>
    </section>
  )
}

export default TagFilterItem
