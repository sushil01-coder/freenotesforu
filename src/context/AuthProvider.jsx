import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import { isSupabaseConfigured, supabase, supabaseConfigProblem } from '../lib/supabase'
import { friendlyAuthError } from '../utils/authErrors'

const NOT_CONNECTED = { message: 'Accounts are not connected to this site yet.', code: 'unconfigured' }

/** Where the browser is, so e-mailed links come back to the page that finishes the job. */
const origin = () => window.location.origin

/** Wraps a supabase-js call so every action returns { error } with a friendly message instead of throwing. */
async function attempt(run) {
  if (!isSupabaseConfigured) return { error: NOT_CONNECTED }
  try {
    return await run()
  } catch (thrown) {
    return { error: friendlyAuthError(thrown) }
  }
}

/**
 * Keeps the signed-in session and the person's own profile and role in one place.
 *
 * The role shown here comes from the database (user_roles) and only controls what the interface displays.
 * It is NOT the security check: Row Level Security in the database is.
 */
export default function AuthProvider({ children }) {
  // undefined = still checking, null = signed out, object = signed in.
  const [session, setSession] = useState(isSupabaseConfigured ? undefined : null)
  const [recovery, setRecovery] = useState(false)
  // The profile and role for one specific user. `userId` says whose they are, so a stale answer is never reused.
  const [account, setAccount] = useState({ userId: null, profile: null, role: null, permissions: [], failed: false })

  // 1. Follow the Supabase session (sign in, sign out, token refresh, and the link from a recovery e-mail).
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session ?? null)
    }).catch(() => {
      if (active) setSession(null)
    })

    // Keep this callback tiny and synchronous: calling other Supabase functions inside it can deadlock.
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next ?? null)
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      if (event === 'SIGNED_OUT') setRecovery(false)
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const userId = session?.user?.id ?? null

  // 2. Load this user's own profile and role. Fails closed: if either can't be read, no role is granted.
  useEffect(() => {
    if (!userId) return undefined
    let active = true

    Promise.all([
      supabase.from('profiles').select('id, display_name, university_id, program_id, status').eq('id', userId).maybeSingle(),
      supabase.from('user_roles').select('role, permissions').eq('user_id', userId).maybeSingle(),
    ])
      .then(([profileResult, roleResult]) => {
        if (!active) return
        const failed = Boolean(profileResult.error || roleResult.error || !profileResult.data || !roleResult.data)
        const suspended = profileResult.data?.status === 'suspended'
        setAccount({
          userId,
          profile: profileResult.data ?? null,
          role: failed || suspended ? null : roleResult.data.role,
          permissions: failed || suspended ? [] : (roleResult.data.permissions ?? []),
          failed,
        })
      })
      .catch(() => {
        if (active) setAccount({ userId, profile: null, role: null, permissions: [], failed: true })
      })

    return () => {
      active = false
    }
  }, [userId])

  const accountReady = account.userId === userId

  let status = 'loading'
  if (!isSupabaseConfigured) status = supabaseConfigProblem ? 'misconfigured' : 'unconfigured'
  else if (session === null) status = 'signedOut'
  else if (session && accountReady) status = 'signedIn'

  // ----- actions: each returns { error } (error is null on success) -----

  const signUp = useCallback(
    ({ email, password, displayName }) =>
      attempt(async () => {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: displayName.trim() }, emailRedirectTo: `${origin()}/login?verified=1` },
        })
        // "Already registered" is deliberately not reported, so nobody can use this form to find out who has an account.
        if (error && !['user_already_exists', 'email_exists'].includes(error.code)) return { error: friendlyAuthError(error) }
        return { error: null, needsVerification: !data?.session }
      }),
    [],
  )

  const signIn = useCallback(
    ({ email, password }) =>
      attempt(async () => {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        return { error: error ? friendlyAuthError(error) : null }
      }),
    [],
  )

  const signOut = useCallback(
    () =>
      attempt(async () => {
        const { error } = await supabase.auth.signOut()
        setAccount({ userId: null, profile: null, role: null, permissions: [], failed: false })
        return { error: error ? friendlyAuthError(error) : null }
      }),
    [],
  )

  const resetPassword = useCallback(
    (email) =>
      attempt(async () => {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${origin()}/reset-password` })
        // Only problems that are not about the address itself are shown, so the form can't reveal who has an account.
        const revealing = ['user_not_found', 'email_not_found'].includes(error?.code)
        return { error: error && !revealing ? friendlyAuthError(error) : null }
      }),
    [],
  )

  const updatePassword = useCallback(
    (password) =>
      attempt(async () => {
        const { error } = await supabase.auth.updateUser({ password })
        if (!error) setRecovery(false)
        return { error: error ? friendlyAuthError(error) : null }
      }),
    [],
  )

  const resendVerification = useCallback(
    (email) =>
      attempt(async () => {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email: email.trim(),
          options: { emailRedirectTo: `${origin()}/login?verified=1` },
        })
        return { error: error ? friendlyAuthError(error) : null }
      }),
    [],
  )

  const updateProfile = useCallback(
    ({ displayName }) =>
      attempt(async () => {
        if (!userId) return { error: friendlyAuthError({ code: 'session_expired' }) }
        const { data, error } = await supabase
          .from('profiles')
          .update({ display_name: displayName.trim() })
          .eq('id', userId)
          .select('id, display_name, university_id, program_id, status')
          .maybeSingle()
        if (error || !data) return { error: friendlyAuthError(error ?? { code: 'unknown' }) }
        setAccount((current) => ({ ...current, profile: data }))
        return { error: null }
      }),
    [userId],
  )

  const value = useMemo(() => {
    const role = status === 'signedIn' ? account.role : null
    return {
      status,
      configProblem: supabaseConfigProblem,
      user: session?.user ?? null,
      profile: status === 'signedIn' ? account.profile : null,
      role,
      permissions: status === 'signedIn' ? account.permissions : [],
      isStaff: role === 'moderator' || role === 'owner',
      isOwner: role === 'owner',
      suspended: status === 'signedIn' && account.profile?.status === 'suspended',
      accountFailed: status === 'signedIn' && account.failed,
      recovery,
      signUp,
      signIn,
      signOut,
      resetPassword,
      updatePassword,
      resendVerification,
      updateProfile,
    }
  }, [status, session, account, recovery, signUp, signIn, signOut, resetPassword, updatePassword, resendVerification, updateProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
