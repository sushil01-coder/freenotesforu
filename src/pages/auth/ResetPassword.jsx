import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { KeyRound, Link2Off } from 'lucide-react'
import Button from '../../components/common/Button'
import PasswordInput from '../../components/forms/PasswordInput'
import PageLoader from '../../components/common/PageLoader'
import AuthNotice from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { usePageTitle } from '../../hooks/usePageTitle'
import { PASSWORD_MIN_LENGTH, validatePasswordChangeForm } from '../../utils/validation'

/** The page the password-reset email links to. Only works while Supabase has opened a recovery session. */
export default function ResetPassword() {
  usePageTitle('Choose a new password')
  const { status, recovery, updatePassword, signOut } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)

  const { errors, handleSubmit } = useFormValidation(validatePasswordChangeForm, async ({ password }) => {
    setError(null)
    setPending(true)
    const result = await updatePassword(password)
    if (result.error) {
      setPending(false)
      setError(result.error)
      return
    }
    // Sign out everywhere so the new password is used from now on, then ask for a fresh login.
    await signOut()
    toast.success('Your password was changed. Please log in with the new one.')
    navigate('/login', { replace: true })
  })

  if (status === 'loading') return <PageLoader />

  // Without a session (link expired, already used, or opened in another browser) there is nothing to change.
  // A signed-in person may also change their password here; that is no more than Account settings allows.
  if (!recovery && status !== 'signedIn') {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-100 text-primary">
          <Link2Off aria-hidden className="size-8" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-bold text-navy">This link does not work</h1>
        <p className="mt-3 text-body">The reset link may have expired or already been used. Request a new one to continue.</p>
        <div className="mt-8 flex flex-col gap-3">
          <Button to="/forgot-password">Request a new link</Button>
          <Link to="/login" className="text-sm font-semibold text-primary hover:underline">
            Back to log in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-navy">Choose a new password</h1>
      <p className="mt-2 text-body">Pick a password you have not used elsewhere.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <PasswordInput name="password" label="New password" autoComplete="new-password" hint={`At least ${PASSWORD_MIN_LENGTH} characters.`} error={errors.password} required />
        <PasswordInput name="confirmPassword" label="Confirm new password" autoComplete="new-password" error={errors.confirmPassword} required />
        <Button type="submit" fullWidth leftIcon={KeyRound} loading={pending}>
          {pending ? 'Saving…' : 'Save new password'}
        </Button>
      </form>

      {error && (
        <AuthNotice tone="error">
          <p>{error.message}</p>
        </AuthNotice>
      )}
    </>
  )
}
