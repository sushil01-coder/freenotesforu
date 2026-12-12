import { Link } from 'react-router'
import { LogIn, Mail } from 'lucide-react'
import Button from '../../components/common/Button'
import TextInput from '../../components/forms/TextInput'
import PasswordInput from '../../components/forms/PasswordInput'
import AuthNotice, { ACCOUNTS_NOT_READY } from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { usePageTitle } from '../../hooks/usePageTitle'
import { validateLoginForm } from '../../utils/validation'

export default function Login() {
  usePageTitle('Log in')
  const { errors, submitted, handleSubmit } = useFormValidation(validateLoginForm)

  return (
    <>
      <h1 className="font-display text-3xl font-bold text-navy">Welcome back</h1>
      <p className="mt-2 text-body">Log in to manage your uploads and saved resources.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <TextInput name="email" type="email" label="Email" icon={Mail} autoComplete="email" placeholder="you@example.com" error={errors.email} required />
        <PasswordInput name="password" label="Password" autoComplete="current-password" error={errors.password} required />
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm font-semibold text-primary hover:underline">
            Forgot your password?
          </Link>
        </div>
        <Button type="submit" fullWidth leftIcon={LogIn}>
          Log in
        </Button>
      </form>

      {submitted && <AuthNotice>{ACCOUNTS_NOT_READY}</AuthNotice>}

      <p className="mt-8 text-center text-sm text-body">
        New to FreeNotesforU?{' '}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </>
  )
}
