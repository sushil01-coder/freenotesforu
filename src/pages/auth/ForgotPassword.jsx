import { useState } from 'react'
import { Link } from 'react-router'
import { Mail, Send } from 'lucide-react'
import Button from '../../components/common/Button'
import TextInput from '../../components/forms/TextInput'
import AuthNotice from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { useAuth } from '../../hooks/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import { validateForgotPasswordForm } from '../../utils/validation'

export default function ForgotPassword() {
  usePageTitle('Reset password')
  const { status, resetPassword } = useAuth()
  const [pending, setPending] = useState(false)
  const [outcome, setOutcome] = useState(null) // null | 'sent' | 'notConnected' | { error }

  const { errors, handleSubmit } = useFormValidation(validateForgotPasswordForm, async ({ email }) => {
    if (status === 'unconfigured' || status === 'misconfigured') {
      setOutcome('notConnected')
      return
    }
    setPending(true)
    const result = await resetPassword(email)
    setPending(false)
    setOutcome(result.error ? { error: result.error } : 'sent')
  })

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-navy">Reset your password</h1>
      <p className="mt-2 text-body">Enter your email and we will send you a link to choose a new password.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <TextInput name="email" type="email" label="Email" icon={Mail} autoComplete="email" placeholder="you@example.com" error={errors.email} required />
        <Button type="submit" fullWidth leftIcon={Send} loading={pending}>
          {pending ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>

      {outcome === 'sent' && (
        <AuthNotice tone="success">
          <p>If an account exists for that email, a reset link is on its way. Check your inbox and spam folder. The link works for a limited time.</p>
        </AuthNotice>
      )}
      {outcome?.error && (
        <AuthNotice tone="error">
          <p>{outcome.error.message}</p>
        </AuthNotice>
      )}
      {outcome === 'notConnected' && (
        <AuthNotice>
          Password reset is not available on this site yet: it has not been connected to its account service. No email was sent and nothing was saved.
        </AuthNotice>
      )}

      <p className="mt-8 text-center text-sm text-body">
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Back to log in
        </Link>
      </p>
    </>
  )
}
