
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import VendorCard from '../components/VendorCard.jsx'
import DailySpecial from '../components/DailySpecial.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { useVendors } from '../hooks/useVendors.js'
import { useVendor } from '../hooks/useVendor.js'

//Allergen-halal feature
import { useAllergenHalal } from '../features/allergen-halal/data/useAllergenHalal.js'
import TagFilterBar from '../features/allergen-halal/screen/TagFilterBar.jsx'
import TagFilterItem from '../features/allergen-halal/screen/TagFilterItem.jsx'

// Display the daily special of any approved vendor.
function VendorDailySpecial({ vendorId }) {

  // Load the vendor and its menu from Firestore.
  const { vendor, menu, loading, error } = useVendor(vendorId)

  // Show a loading indicator.
  if (loading) {
    return <Loading />
  }

  // Handle errors without affecting other vendors.
  if (error) {
    return (
      <p className="field-error" role="alert">
        Could not load vendor special: {error}
      </p>
    )
  }

  // Only display specials from approved vendors.
  if (!vendor?.approved) {
    return null
  }

  // Find the featured menu item.
  const featuredItem = menu.find(
    (item) => item.special === true
  )

  if (!featuredItem) {
    return null
  }

  // Attach vendor information to the special.
  const specialItem = {
    ...featuredItem,
    vendorId: vendor.id,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }

  return (
    <div>
      <h3>{vendor.name}</h3>

      <DailySpecial item={specialItem} />

      <p>
        <Link to={`/vendor/${vendor.id}`}>
          View {vendor.name} Menu
        </Link>
      </p>
    </div>
  )
}


// HomePage displays all approved restaurants
// and their daily specials in real time.
export default function HomePage() {

  // Week 9: Read the PWA shortcut from the URL.
  const [searchParams] = useSearchParams()
  const viewSpecial = searchParams.get('view') === 'special'
  const specialRef = useRef(null)

  // Load all approved restaurants from Firestore.
  const { vendors, loading, error, reload } = useVendors()

  //2412921: Real-time Halal / Allergen menu filtering.
  const allergenHalal = useAllergenHalal()

  // Week 9: Focus today's special when opened
  // from the installed application's shortcut.
  useEffect(() => {
    if (viewSpecial && !loading && !error && specialRef.current) {
      specialRef.current.focus({ preventScroll: true })

      specialRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }, [viewSpecial, loading, error])

  // Show loading while restaurant data is retrieved.
  if (loading) {
    return <Loading />
  }

  // Show errors and allow users to retry.
  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={reload}
      />
    )
  }

  //2412921: Handle tag filter
  const handleAddFilteredItem = (item) => {
      if (!onAddToCart) return
      onAddToCart({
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
    <>
      {/*2412921: Filter menu items across vendors by Halal or allergen tag. */}
      <section aria-label="Filter by Halal or Allergen">
        <h2 className="section-title">
          Filter by Halal / Allergen
        </h2>

        <TagFilterBar
          tags={allergenHalal.availableTags}
          selectedTag={allergenHalal.selectedTag}
          onSelectTag={allergenHalal.setSelectedTag}
        />

        {allergenHalal.selectedTag !== 'All' && (
          <TagFilterItem
            items={allergenHalal.items}
            selectedTag={allergenHalal.selectedTag}
            loading={allergenHalal.loading}
            error={allergenHalal.error}
            isOfflineData={allergenHalal.isOfflineData}
            onAdd={handleAddFilteredItem}
          />
        )}
      </section>

      {/* Display daily specials from all approved vendors. */}
      <section
        id="todays-special"
        ref={specialRef}
        tabIndex={-1}
        aria-label="Today's Special"
      >
        <h2 className="section-title">
          Today's Specials
        </h2>

        <p className="muted">
          Daily specials from campus food vendors
          will appear here when available.
        </p>

        {vendors.map((vendor) => (
          <VendorDailySpecial
            key={vendor.id}
            vendorId={vendor.id}
          />
        ))}
      </section>

      {/* Display all approved restaurants. */}
      <section>
        <h2 className="section-title">
          Campus Food Vendors
        </h2>

        {vendors.length === 0 ? (
          <p className="muted">
            No restaurants are available at the moment.
          </p>
        ) : (
          <div className="vendor-grid">
            {vendors.map((vendor) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
              />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
