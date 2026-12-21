import { normalizeItemDietary, HALAL_STATUS } from '../data/dietaryFirestore.js'

const HALAL_BADGE_CONFIG = {
  [HALAL_STATUS.CERTIFIED]: {
    label: 'Halal Certified',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  [HALAL_STATUS.MUSLIM_OWNED]: {
    label: 'Muslim-Owned Halal',
    className: 'bg-teal-100 text-teal-800 border-teal-300',
  },
  [HALAL_STATUS.NON_HALAL]: {
    label: 'Non-Halal',
    className: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  [HALAL_STATUS.UNSPECIFIED]: {
    label: 'Halal Status Unspecified',
    className: 'bg-stone-100 text-stone-600 border-stone-300',
  },
}

/**
 * Displays Halal status and allergen warnings for a single menu item.
 */
export function AllergenHalalBadges({ item, showUnspecified = false }) {
  const { halalStatus, allergens } = normalizeItemDietary(item)
  const halalMeta = HALAL_BADGE_CONFIG[halalStatus] || HALAL_BADGE_CONFIG[HALAL_STATUS.UNSPECIFIED]

  const shouldShowHalal =
    showUnspecified || halalStatus !== HALAL_STATUS.UNSPECIFIED

  return (
    <div className="flex flex-wrap items-center gap-1.5 mt-1.5" aria-label="Dietary information">
      {shouldShowHalal && (
        <span
          className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border ${halalMeta.className}`}
        >
          {halalMeta.label}
        </span>
      )}

      {allergens.map((allergen) => (
        <span
          key={allergen}
          className="inline-flex items-center px-2 py-0.5 text-xs font-medium rounded border bg-amber-50 text-amber-900 border-amber-300"
        >
          Contains {allergen.replace('-', ' ')}
        </span>
      ))}
    </div>
  )
}
