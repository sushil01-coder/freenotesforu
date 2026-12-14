import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from './useAuth'
import { useToast } from './useToast'

/**
 * One shared "log out" action for every button that has one.
 * It goes to the home page FIRST: if it waited until the session ended, the page guards would notice the
 * missing session and send the person to the login screen instead.
 */
export function useSignOut() {
  const { signOut } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  return useCallback(async () => {
    navigate('/', { replace: true })
    const { error } = await signOut()
    if (error) toast.error(error.message)
    else toast.success('You have been logged out.')
  }, [navigate, signOut, toast])
}
