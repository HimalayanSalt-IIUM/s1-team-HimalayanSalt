const CACHE_KEY = 'campuseats_allergen_halal_menu_v1'
export const ALLERGEN_HALAL_SW_CACHE = 'campuseats-allergen-halal-v1'

export function saveCachedMenuItems(items) {
  try {
    window.localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), items: Array.isArray(items) ? items : [] })
    )
  } catch {
    // Ignore quota or storage errors
  }
}

export function loadCachedMenuItems() {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed.items) ? parsed.items : []
  } catch {
    return []
  }
}

export function filterCachedItemsByTag(items, selectedTag) {
  const list = Array.isArray(items) ? items : []
  const normalized = String(selectedTag || 'All').trim().toLowerCase()
  if (!normalized || normalized === 'all') return list

  return list.filter((item) =>
    Array.isArray(item.tags) &&
    item.tags.some((tag) => String(tag).toLowerCase() === normalized)
  )
}
