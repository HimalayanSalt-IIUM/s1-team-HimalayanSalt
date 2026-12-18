import { lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'

// Import authentication and cart providers.
import { AuthProvider } from './context/AuthProvider.jsx'
import { CartProvider } from './context/CartProvider.jsx'

// Shared layout and route protection.
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RoleRoute from './components/RoleRoute.jsx'

// Main application pages.
import HomePage from './pages/HomePage.jsx'
import VendorPage from './pages/VendorPage.jsx'
import CartPage from './pages/CartPage.jsx'
import OrdersPage from './pages/OrdersPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

// Authentication pages.
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

// Vendor registration page.
import BecomeVendorPage from './pages/BecomeVendorPage.jsx'

// 2417185: Group Orders feature styling.
import './features/group-orders/group-orders.css'

// WEEK 8: Lazy load rarely used pages.
const DashboardPage = lazy(
  () => import('./pages/DashboardPage.jsx')
)

const AdminPage = lazy(
  () => import('./pages/AdminPage.jsx')
)

const SeedPage = lazy(
  () => import('./pages/SeedPage.jsx')
)

// 2417185: Group Orders pages.
const GroupOrdersPage = lazy(
  () => import('./features/group-orders/GroupOrdersPage.jsx')
)

const GroupOrderRoom = lazy(
  () => import('./features/group-orders/GroupOrderRoom.jsx')
)

// 2411761: Vendor Insights page.
const InsightsPage = lazy(
  () => import('./features/vendor-insights/InsightsPage.jsx')
)

// Main CampusEats application.
function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <CartProvider>

          <Routes>

            <Route element={<Layout />}>

              {/* PUBLIC ROUTES */}

              <Route
                index
                element={<HomePage />}
              />

              <Route
                path="vendor/:id"
                element={<VendorPage />}
              />

              <Route
                path="login"
                element={<LoginPage />}
              />

              <Route
                path="register"
                element={<RegisterPage />}
              />

              {/* PROTECTED ROUTES */}

              <Route element={<ProtectedRoute />}>

                <Route
                  path="cart"
                  element={<CartPage />}
                />

                <Route
                  path="orders"
                  element={<OrdersPage />}
                />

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

                <Route
                  path="dashboard"
                  element={<DashboardPage />}
                />

                {/* 2411761: Vendor Insights. */}
                <Route
                  path="insights"
                  element={<InsightsPage />}
                />

              </Route>

              {/* ADMIN-ONLY ROUTES */}

              <Route element={<RoleRoute roles={['admin']} />}>

                <Route
                  path="admin"
                  element={<AdminPage />}
                />

              </Route>

              {/* DEVELOPMENT-ONLY SEED PAGE */}

              {import.meta.env.DEV && (

                <Route element={<RoleRoute roles={['admin']} />}>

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