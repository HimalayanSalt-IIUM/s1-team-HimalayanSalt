
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { Loading } from './Status.jsx'

// RoleRoute protects pages that require a specific user role.
// Actual database security is enforced by Firestore Security Rules.
function RoleRoute({ roles }) {

  // Get the current user, role and loading state.
  const { user, role, loading } = useAuth()

  // Wait until Firebase Authentication and Firestore
  // have finished loading the user's profile.
  if (loading) {
    return <Loading />
  }

  // Redirect unauthenticated users to the login page.
  if (!user) {
    return <Navigate to="/login" replace />
  }

  // TODO 1: Check whether the user's role is allowed.
  // Block access if the role is not in the allowed roles array.
  if (!roles.includes(role)) {
    return (
      <p className="muted">
        This page is for {roles.join(' or ')} accounts.
      </p>
    )
  }

  // Render the requested page if the user is authorized.
  return <Outlet />
}

export default RoleRoute
