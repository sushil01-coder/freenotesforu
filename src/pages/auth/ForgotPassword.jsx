import { Link } from 'react-router'
import { Mail, Send } from 'lucide-react'
import Button from '../../components/common/Button'
import TextInput from '../../components/forms/TextInput'
import AuthNotice from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { usePageTitle } from '../../hooks/usePageTitle'
import { validateForgotPasswordForm } from '../../utils/validation'

export default function ForgotPassword() {
  usePageTitle('Reset password')
  const { errors, submitted, handleSubmit } = useFormValidation(validateForgotPasswordForm)

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-navy">Reset your password</h1>
      <p className="mt-2 text-body">Enter your email and we will send you a link to choose a new password.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <TextInput name="email" type="email" label="Email" icon={Mail} autoComplete="email" placeholder="you@example.com" error={errors.email} required />
        <Button type="submit" fullWidth leftIcon={Send}>
          Send reset link
        </Button>
      </form>

      {submitted && (
        <AuthNotice>
          Password reset is not available yet: this is a preview of the form. No email was sent and nothing was saved.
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
