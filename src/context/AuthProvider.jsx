
import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../firebase.js'
import { AuthContext } from './auth-context.js'
import {
  ensureUserProfile,
  subscribeToProfile,
} from '../services/users.js'

export function AuthProvider({ children }) {
  // null = no user currently in our React state.
  const [user, setUser] = useState(null)

  // The user's profile stored in Cloud Firestore.
  const [profile, setProfile] = useState(null)

  // Wait for both Firebase Authentication and the user's profile.
  const [loading, setLoading] = useState(true)

  // Listen whenever Firebase restores a session, logs in, or logs out.
  useEffect(() => {
    let stopProfile = () => {}
    let generation = 0

    const stopAuth = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        const current = ++generation

        // Stop listening to the previous user's profile.
        stopProfile()

        setUser(firebaseUser)
        setProfile(null)

        // No user is currently signed in.
        if (!firebaseUser) {
          setLoading(false)
          return
        }

        // Wait for the Firestore profile before showing role-based pages.
        setLoading(true)

        try {
          // Create a student profile if this user is new.
          await ensureUserProfile(firebaseUser)
        } catch (err) {
          console.error('Could not create user profile:', err)
        }

        // Ignore outdated callbacks when users switch accounts.
        if (current !== generation) return

        // Listen to live changes in the user's Firestore profile.
        stopProfile = subscribeToProfile(
          firebaseUser.uid,
          (data) => {
            if (current !== generation) return

            setProfile(data)
            setLoading(false)
          },
          (err) => {
            if (current !== generation) return

            console.error('Could not load user profile:', err)
            setLoading(false)
          }
        )
      }
    )

    // Remove both listeners when this Provider is unmounted.
    return () => {
      generation++
      stopAuth()
      stopProfile()
    }
  }, [])

  // Create a new email/password account and save the student's name.
  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    )

    await updateProfile(credential.user, { displayName: name })

    // Create or update the user's Firestore profile.
    await ensureUserProfile(credential.user, name)
  }

  // Return the Promise so LoginPage can await it and handle failures.
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  // Opens the Firebase-managed Google sign-in pop-up.
  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider())
  }

  // Return the Promise so Header can await logout finishing.
  function logout() {
    return signOut(auth)
  }

  // The user's role comes from Firestore, not from the client.
  const role = profile?.role ?? null

  // Everything that components may access through useAuth().
  const value = {
    user,
    profile,
    role,
    loading,
    register,
    login,
    loginWithGoogle,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
