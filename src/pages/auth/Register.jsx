import { Link } from 'react-router'
import { Mail, User, UserPlus } from 'lucide-react'
import Button from '../../components/common/Button'
import Checkbox from '../../components/forms/Checkbox'
import PasswordInput from '../../components/forms/PasswordInput'
import TextInput from '../../components/forms/TextInput'
import AuthNotice, { ACCOUNTS_NOT_READY } from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { usePageTitle } from '../../hooks/usePageTitle'
import { PASSWORD_MIN_LENGTH, validateRegisterForm } from '../../utils/validation'

export default function Register() {
  usePageTitle('Create account')
  const { errors, submitted, handleSubmit } = useFormValidation(validateRegisterForm)

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-navy">Create your account</h1>
      <p className="mt-2 text-body">An account lets you share notes and keep track of your submissions. Browsing stays free without one.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <TextInput name="name" label="Full name" icon={User} autoComplete="name" error={errors.name} required />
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
        <Button type="submit" fullWidth leftIcon={UserPlus}>
          Create account
        </Button>
      </form>

      {submitted && <AuthNotice>{ACCOUNTS_NOT_READY}</AuthNotice>}

      <p className="mt-8 text-center text-sm text-body">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </>
  )
}
