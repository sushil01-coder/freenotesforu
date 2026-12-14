import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { MailCheck, Mail, User, UserPlus } from 'lucide-react'
import Button from '../../components/common/Button'
import Checkbox from '../../components/forms/Checkbox'
import PasswordInput from '../../components/forms/PasswordInput'
import TextInput from '../../components/forms/TextInput'
import AuthNotice, { ACCOUNTS_NOT_READY } from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { useAuth } from '../../hooks/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import { PASSWORD_MIN_LENGTH, validateRegisterForm } from '../../utils/validation'

export default function Register() {
  usePageTitle('Create account')
  const { status, signUp, resendVerification } = useAuth()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)
  const [notConnected, setNotConnected] = useState(false)
  const [sentTo, setSentTo] = useState(null)
  const [resent, setResent] = useState(false)

  const { errors, handleSubmit } = useFormValidation(validateRegisterForm, async (values) => {
    setError(null)
    if (status === 'unconfigured' || status === 'misconfigured') {
      setNotConnected(true)
      return
    }
    setPending(true)
    const result = await signUp({ email: values.email, password: values.password, displayName: values.name })
    setPending(false)
    if (result.error) setError(result.error)
    else if (result.needsVerification) setSentTo(values.email.trim())
    // No verification needed (e-mail confirmation switched off): the session starts and we redirect below.
  })

  if (status === 'signedIn') return <Navigate to="/student" replace />

  async function resend() {
    const result = await resendVerification(sentTo)
    if (result.error) setError(result.error)
    else setResent(true)
  }

  if (sentTo) {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-100 text-primary">
          <MailCheck aria-hidden className="size-8" />
        </span>
        <h1 className="mt-6 font-display text-3xl font-bold text-navy">Check your email</h1>
        <p className="mt-3 text-body">
          We sent a verification link to <strong className="break-all text-navy">{sentTo}</strong>. Open it to confirm your address, then log in.
          If you do not see it, check your spam folder.
        </p>
        {error && <AuthNotice tone="error">
            <p>{error.message}</p>
          </AuthNotice>}
        {resent && (
          <AuthNotice tone="success">
            <p>We sent the email again.</p>
          </AuthNotice>
        )}
        <div className="mt-8 flex flex-col gap-3">
          <Button to="/login">Go to log in</Button>
          <Button variant="ghost" onClick={resend}>
            Send the email again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-navy">Create your account</h1>
      <p className="mt-2 text-body">An account lets you share notes and keep track of your submissions. Browsing stays free without one.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <TextInput name="name" label="Full name" icon={User} autoComplete="name" maxLength={80} error={errors.name} required />
        <TextInput name="email" type="email" label="Email" icon={Mail} autoComplete="email" placeholder="you@example.com" error={errors.email} required />
        <PasswordInput
          name="password"
          label="Password"
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          error={errors.password}
          required
        />
        <PasswordInput name="confirmPassword" label="Confirm password" autoComplete="new-password" error={errors.confirmPassword} required />
        <Checkbox name="acceptTerms" error={errors.acceptTerms}>
          I agree to the{' '}
          <Link to="/terms" className="font-semibold text-primary underline">Terms of Use</Link> and{' '}
          <Link to="/privacy" className="font-semibold text-primary underline">Privacy Policy</Link>.
        </Checkbox>
        <Button type="submit" fullWidth leftIcon={UserPlus} loading={pending}>
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      {error && (
        <AuthNotice tone="error">
          <p>{error.message}</p>
        </AuthNotice>
      )}
      {notConnected && <AuthNotice>{ACCOUNTS_NOT_READY}</AuthNotice>}

      <p className="mt-8 text-center text-sm text-body">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </>
  )
}
