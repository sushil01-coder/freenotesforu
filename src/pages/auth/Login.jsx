import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { LogIn, Mail } from 'lucide-react'
import Button from '../../components/common/Button'
import TextInput from '../../components/forms/TextInput'
import PasswordInput from '../../components/forms/PasswordInput'
import AuthNotice, { ACCOUNTS_NOT_READY } from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { useAuth } from '../../hooks/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import { safeRedirect } from '../../utils/safeRedirect'
import { validateLoginForm } from '../../utils/validation'

export default function Login() {
  usePageTitle('Log in')
  const { status, signIn, resendVerification } = useAuth()
  const location = useLocation()
  const [params] = useSearchParams()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)
  const [email, setEmail] = useState('')
  const [resent, setResent] = useState(false)
  const [notConnected, setNotConnected] = useState(false)

  const { errors, handleSubmit } = useFormValidation(validateLoginForm, async (values) => {
    setError(null)
    setResent(false)
    if (status === 'unconfigured' || status === 'misconfigured') {
      setNotConnected(true)
      return
    }
    setPending(true)
    setEmail(values.email)
    const result = await signIn(values)
    setPending(false)
    if (result.error) setError(result.error)
    // On success the session changes and the redirect below takes over.
  })

  // Already signed in (or just signed in): go where the person was heading.
  if (status === 'signedIn') return <Navigate to={safeRedirect(location.state?.from)} replace />

  async function resend() {
    const result = await resendVerification(email)
    if (result.error) setError(result.error)
    else setResent(true)
  }

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-navy">Welcome back</h1>
      <p className="mt-2 text-body">Log in to manage your uploads and saved resources.</p>

      {params.get('verified') === '1' && !error && (
        <AuthNotice tone="success">
          <p>If your email link worked, your address is confirmed. You can log in now.</p>
        </AuthNotice>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <TextInput name="email" type="email" label="Email" icon={Mail} autoComplete="email" placeholder="you@example.com" error={errors.email} required />
        <PasswordInput name="password" label="Password" autoComplete="current-password" error={errors.password} required />
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm font-semibold text-primary hover:underline">
            Forgot your password?
          </Link>
        </div>
        <Button type="submit" fullWidth leftIcon={LogIn} loading={pending}>
          {pending ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      {error && (
        <AuthNotice tone="error">
          <p>{error.message}</p>
          {error.code === 'email_not_confirmed' && !resent && (
            <button type="button" onClick={resend} className="font-semibold underline">
              Send the verification email again
            </button>
          )}
        </AuthNotice>
      )}
      {resent && (
        <AuthNotice tone="success">
          <p>We sent a new verification email. Check your inbox and spam folder.</p>
        </AuthNotice>
      )}
      {notConnected && <AuthNotice>{ACCOUNTS_NOT_READY}</AuthNotice>}

      <p className="mt-8 text-center text-sm text-body">
        New to FreeNotesforU?{' '}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </>
  )
}
