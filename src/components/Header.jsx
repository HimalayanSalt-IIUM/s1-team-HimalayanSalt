import { NavLink, useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { useInstallPrompt } from '../hooks/useInstallPrompt.js'

// Header displays navigation links, shopping cart count,
// authentication status and the current user's role.
function Header() {

  // Get the total cart quantity.
  const { count } = useCart()

  // Week 7: Retrieve the Firestore profile and role.
  const { user, profile, role, loading, logout } = useAuth()

  // Week 9: PWA installation prompt.
  const { canInstall, install } = useInstallPrompt()

  const navigate = useNavigate()

  // Handle Firebase logout.
  async function handleLogout() {
    try {
      await logout()
      navigate('/')
    } catch (error) {
      console.error('Logout failed:', error)
      alert('Could not log out. Please try again.')
    }
  }

  // Highlight the active navigation link.
  function navLinkStyle({ isActive }) {
    return {
      fontWeight: isActive ? 700 : 400,
      textDecoration: isActive ? 'underline' : 'none',
    }
  }

  return (
    <header className="header">

      <h1 className="logo">
        CampusEats
      </h1>

      <nav className="nav" aria-label="Main navigation">

        {/* Public vendor list. */}
        <NavLink to="/" end style={navLinkStyle}>
          Vendors
        </NavLink>

        {/* Week 7: Vendor-only dashboard link. */}
        {role === 'vendor' && (
          <NavLink to="/dashboard" style={navLinkStyle}>
            Dashboard
          </NavLink>
        )}

        {/* Week 7: Admin-only navigation link. */}
        {role === 'admin' && (
          <NavLink to="/admin" style={navLinkStyle}>
            Admin
          </NavLink>
        )}

        {/* Week 7: Student vendor application link. */}
        {role === 'student' && (
          <NavLink to="/become-vendor" style={navLinkStyle}>
            Sell food
          </NavLink>
        )}

        {/* Customer order history. */}
        <NavLink to="/orders" style={navLinkStyle}>
          My Orders
        </NavLink>

        {/* Shopping cart and item count. */}
        <NavLink
          to="/cart"
          className="cart"
          style={navLinkStyle}
        >
          Cart <span className="badge">{count}</span>
        </NavLink>

        {/* Week 9: Show the install button when available. */}
        {canInstall && (
          <button
            type="button"
            className="link"
            onClick={install}
          >
            Install app
          </button>
        )}

        {/* Authentication and profile loading state. */}
        {loading ? (

          <span className="user-name">
            Loading...
          </span>

        ) : user ? (

          <>

            {/* Display the user's name and Firestore role. */}
            <span className="user-name">
              Hi, {profile?.name || user.displayName || user.email}
              {role && ` (${role})`}
            </span>

            <button
              type="button"
              className="link"
              onClick={handleLogout}
            >
              Log out
            </button>

          </>

        ) : (

          <NavLink to="/login" style={navLinkStyle}>
            Log in
          </NavLink>

        )}

      </nav>

    </header>
  )
}

export default Header