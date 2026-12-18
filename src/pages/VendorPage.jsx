import { Link, useParams } from 'react-router'
import MenuList from '../components/MenuList.jsx'
import DailySpecial from '../components/DailySpecial.jsx'

// 2418979: Ratings and Reviews feature.
import VendorReviews from '../features/ratings/VendorReviews.jsx'

import { Loading, ErrorMessage } from '../components/Status.jsx'
import { useVendor } from '../hooks/useVendor.js'

// 2417591: Opening Hours and Sold Out feature.
import ShopStatusBadge from '../features/opening-hours/ShopStatusBadge.jsx'


// VendorPage displays one restaurant and its live menu.
export default function VendorPage() {

  // Get the restaurant ID from the URL.
  const { id } = useParams()

  // Load the restaurant and its menu from Firestore.
  const { vendor, menu, loading, error } = useVendor(id)

  // Display a loading indicator.
  if (loading) {
    return <Loading />
  }

  // Display any Firestore errors.
  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    )
  }

  // Handle an invalid restaurant ID.
  if (!vendor) {
    return (
      <section>
        <h2 className="section-title">Vendor not found</h2>

        <p className="muted">
          The requested restaurant does not exist.
        </p>

        <Link to="/">Back to vendors</Link>
      </section>
    )
  }

  // Attach vendor details to every menu item.
  // This allows the cart to identify the restaurant
  // and assign orders to the correct vendor owner.
  const items = menu.map((item) => ({
    ...item,
    vendorId: vendor.id,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }))

  // Find the Daily Special using the Firestore special field.
  const specialItem = items.find(
    (item) => item.special === true
  )

  return (
    <section>

      {/* Navigation back to all restaurants. */}
      <p>
        <Link to="/">← All vendors</Link>
      </p>

      {/* Display restaurant information. */}
      <h2 className="section-title">
        {vendor.name}
      </h2>

      <p className="muted">
        {vendor.location} · {vendor.openHours}
      </p>

      {/* 2417591: Display the restaurant's open or closed status. */}
      <ShopStatusBadge vendor={vendor} />

      {/* 2417185: Group Orders feature.
          Available for every approved restaurant. */}
      {vendor.approved === true && (

        <section className="group-orders-page">

          <div className="group-order-card">

            <h2>Order Together</h2>

            <p>
              Create a group order, invite your friends,
              and combine everyone's food into one order.
            </p>

            <Link
              to={
                `/group-orders?shopId=${encodeURIComponent(vendor.id)}`
              }
              className="group-order-primary"
            >
              Start Group Order
            </Link>

            {' '}

            <Link
              to="/group-orders"
              className="group-order-secondary"
            >
              Join a Group
            </Link>

          </div>

        </section>

      )}

      {/* Display the Daily Special using Firestore Timestamp. */}
      {specialItem && (
        <DailySpecial item={specialItem} />
      )}

      {/* Display the live Firestore menu. */}
      <h2 className="section-title">
        Menu
      </h2>

      <MenuList items={items} />

      {/* 2418979: Average rating and student reviews. */}
      <VendorReviews vendorId={vendor.id} />

    </section>
  )
}