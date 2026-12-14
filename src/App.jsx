
import { lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'

// Import the authentication provider for Firebase login,
// registration, user profiles and roles.
import { AuthProvider } from './context/AuthProvider.jsx'

// Import the provider that manages the shared shopping cart.
import { CartProvider } from './context/CartProvider.jsx'

// Import the shared layout containing Header, Outlet, and Footer.
import Layout from './components/Layout.jsx'

// Import the component that protects pages from guests.
import ProtectedRoute from './components/ProtectedRoute.jsx'

// Week 7: Import the component that protects role-specific pages.
import RoleRoute from './components/RoleRoute.jsx'

// Import the five pages from Week 4.
import HomePage from './pages/HomePage.jsx'
import VendorPage from './pages/VendorPage.jsx'
import CartPage from './pages/CartPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// Import the two authentication pages from Week 5.
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

// Week 7: Import vendor application page.
import BecomeVendorPage from './pages/BecomeVendorPage.jsx'

// 2417185: Group Orders feature styling.
import './features/group-orders/group-orders.css'

// WEEK 8 B1: Lazy load rarely used pages.
// These pages are downloaded only when they are needed.
const DashboardPage = lazy(
  () => import('./pages/DashboardPage.jsx')
)

const AdminPage = lazy(
  () => import('./pages/AdminPage.jsx')
)

const SeedPage = lazy(
  () => import('./pages/SeedPage.jsx')
)

// 2417185: Lazy load Group Orders pages.
const GroupOrdersPage = lazy(
  () => import(
    './features/group-orders/GroupOrdersPage.jsx'
  )
)

const GroupOrderRoom = lazy(
  () => import(
    './features/group-orders/GroupOrderRoom.jsx'
  )
)

// Main CampusEats application component.
//
// WEEK 8 architecture:
// 1. BrowserRouter manages navigation using URLs.
// 2. AuthProvider manages authentication, profiles and roles.
// 3. CartProvider shares optimized shopping cart state.
// 4. Routes determines which page to display.
// 5. Layout keeps Header and Footer visible.
// 6. ProtectedRoute restricts pages to signed-in users.
// 7. RoleRoute restricts pages to specific user roles.
// 8. React.lazy loads rarely used pages on demand.
function App() {
  return (
    <BrowserRouter>

      {/* Share authentication, profiles and roles
          across the entire application. */}
      <AuthProvider>

        {/* Share shopping cart data across the entire application. */}
        <CartProvider>

          {/* Choose which page to display based on the current URL. */}
          <Routes>

            {/* Layout provides the shared Header, Outlet, and Footer. */}
            <Route element={<Layout />}>

              {/* PUBLIC PAGE: Everyone can view approved restaurants. */}
              <Route
                index
                element={<HomePage />}
              />

              {/* PUBLIC PAGE: Everyone can view a restaurant's menu. */}
              <Route
                path="vendor/:id"
                element={<VendorPage />}
              />

              {/* PUBLIC PAGE: Users can log in with email or Google. */}
              <Route
                path="login"
                element={<LoginPage />}
              />

              {/* PUBLIC PAGE: Users can register a new account. */}
              <Route
                path="register"
                element={<RegisterPage />}
              />

              {/* PROTECTED ROUTES: Only signed-in users
                  can access these pages. */}
              <Route element={<ProtectedRoute />}>

                {/* PROTECTED PAGE: Shopping cart and checkout form. */}
                <Route
                  path="cart"
                  element={<CartPage />}
                />

                {/* PROTECTED PAGE: Previously placed orders. */}
                <Route
                  path="orders"
                  element={<OrdersPage />}
                />

                {/* WEEK 7: Apply to become a vendor. */}
                <Route
                  path="become-vendor"
                  element={<BecomeVendorPage />}
                />

                {/* 2417185: Create or join a group order. */}
                <Route
                  path="group-orders"
                  element={<GroupOrdersPage />}
                />

                {/* 2417185: Real-time Group Order Room. */}
                <Route
                  path="group-orders/:groupId"
                  element={<GroupOrderRoom />}
                />

              </Route>

              {/* VENDOR-ONLY ROUTES */}
              <Route element={<RoleRoute roles={['vendor']} />}>

                {/* WEEK 8: Dashboard is now lazy loaded. */}
                <Route
                  path="dashboard"
                  element={<DashboardPage />}
                />

              </Route>

              {/* ADMIN-ONLY ROUTES */}
              <Route element={<RoleRoute roles={['admin']} />}>

                {/* WEEK 8: Admin page is now lazy loaded. */}
                <Route
                  path="admin"
                  element={<AdminPage />}
                />

              </Route>

              {/* DEVELOPMENT ONLY:
                  Upload demo data to Firestore.
                  Only admins can access the seed page. */}
              {import.meta.env.DEV && (

                <Route element={<RoleRoute roles={['admin']} />}>

                  {/* WEEK 8: Seed page is now lazy loaded. */}
                  <Route
                    path="seed"
                    element={<SeedPage />}
                  />

                </Route>

              )}

              {/* NOT FOUND PAGE */}
              <Route
                path="*"
                element={<NotFoundPage />}
              />

            </Route>

          </Routes>

        </CartProvider>
      </AuthProvider>

    </BrowserRouter>
  )
}

export default App
