import { Navigate, Outlet, useLocation } from 'react-router'
import { LockKeyhole, PlugZap, ShieldAlert, UserX } from 'lucide-react'
import PageLoader from '../../components/common/PageLoader'
import { useAuth } from '../../hooks/useAuth'
import GuardScreen from './GuardScreen'

/**
 * These guards decide what the INTERFACE shows. They are a convenience, not security:
 * anyone can change browser code, so the database (Row Level Security) is what really protects the data.
 * Every guard fails closed: when in doubt, the protected page is not shown.
 */

function NotConnected({ problem }) {
  return (
    <GuardScreen icon={PlugZap} title="Sign-in is not connected yet" actions={[{ label: 'Back to home', to: '/' }]}>
      <p>This site has not been linked to its account service, so signed-in areas are switched off.</p>
      {problem && <p className="font-mono text-xs text-danger">{problem}</p>}
    </GuardScreen>
  )
}

/** Shared checks for both guards. Returns a screen to show, or null when the person may continue. */
function useBlockingScreen() {
  const { status, configProblem, suspended, accountFailed, signOut } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <PageLoader />
  if (status === 'unconfigured' || status === 'misconfigured') return <NotConnected problem={status === 'misconfigured' ? configProblem : null} />
  if (status === 'signedOut') return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
  if (suspended) {
    return (
      <GuardScreen
        icon={UserX}
        title="This account is not active"
        actions={[{ label: 'Log out', onClick: signOut }, { label: 'Contact us', to: '/contact' }]}
      >
        <p>Access to this account has been paused. If you think this is a mistake, please contact us.</p>
      </GuardScreen>
    )
  }
  if (accountFailed) {
    return (
      <GuardScreen icon={ShieldAlert} title="We could not load your account" actions={[{ label: 'Try again', onClick: () => window.location.reload() }]}>
        <p>Something went wrong while checking your account, so this page is hidden to be safe. Please try again.</p>
      </GuardScreen>
    )
  }
  return null
}

/** Any signed-in, active account. */
export function RequireAuth() {
  return useBlockingScreen() ?? <Outlet />
}

/** Moderators and owners only. */
export function RequireStaff() {
  const blocking = useBlockingScreen()
  const { isStaff } = useAuth()
  if (blocking) return blocking
  if (!isStaff) {
    return (
      <GuardScreen icon={LockKeyhole} title="You do not have access to this area" actions={[{ label: 'Go to my dashboard', to: '/student' }]}>
        <p>The admin area is only for moderators and the site owner.</p>
      </GuardScreen>
    )
  }
  return <Outlet />
}
