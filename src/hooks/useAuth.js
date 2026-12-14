import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

/**
 * Who is signed in, and the actions to sign in or out.
 *
 *   const { status, user, profile, role, isStaff, signIn, signOut } = useAuth()
 *
 * `status` is one of: 'loading' | 'signedOut' | 'signedIn' | 'unconfigured' | 'misconfigured'.
 *
 * IMPORTANT: `role` and `isStaff` only decide what the interface SHOWS. They are never a security check:
 * the database decides what each account may read or change (Row Level Security).
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }
  return context
}
