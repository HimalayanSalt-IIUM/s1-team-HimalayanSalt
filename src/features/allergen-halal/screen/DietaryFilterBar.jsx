import { useEffect, useState } from 'react'
import { COMMON_ALLERGENS } from '../data/dietaryFirestore.js'

/**
 * Interactive filter bar for Halal preference and allergen exclusions.
 * Also displays an offline indicator when `navigator.onLine` is false.
 */
export function DietaryFilterBar({
  halalOnly,
  onHalalOnlyChange,
  excludedAllergens,
  onExcludedAllergensChange,
  resultCount,
  totalCount,
}) {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  )

  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  function toggleAllergen(allergen) {
    if (excludedAllergens.includes(allergen)) {
      onExcludedAllergensChange(excludedAllergens.filter((a) => a !== allergen))
    } else {
      onExcludedAllergensChange([...excludedAllergens, allergen])
    }
  }

  function clearAllFilters() {
    onHalalOnlyChange(false)
    onExcludedAllergensChange([])
  }

  const hasActiveFilters = halalOnly || excludedAllergens.length > 0

  return (
    <section
      aria-label="Halal and allergen filters"
      className="rounded-lg border border-stone-200 bg-white p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={halalOnly}
              onChange={(e) => onHalalOnlyChange(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300"
            />
            <span>Halal items only</span>
          </label>

          {isOffline && (
            <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded bg-stone-200 text-stone-800">
              Offline mode — using cached menu
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs text-stone-600">
          {typeof resultCount === 'number' && typeof totalCount === 'number' && (
            <span>
              Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong> items
            </span>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="underline hover:text-stone-900 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-medium text-stone-700">Exclude allergens:</p>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_ALLERGENS.map((allergen) => {
            const excluded = excludedAllergens.includes(allergen)
            return (
              <button
                key={allergen}
                type="button"
                onClick={() => toggleAllergen(allergen)}
                aria-pressed={excluded}
                className={`px-2.5 py-1 text-xs rounded-full border transition cursor-pointer ${
                  excluded
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                }`}
              >
                {excluded ? `No ${allergen.replace('-', ' ')} ×` : allergen.replace('-', ' ')}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
