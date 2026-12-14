import { useState } from 'react'
import { KeyRound, LogOut } from 'lucide-react'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import PageHeader from '../../components/common/PageHeader'
import PasswordInput from '../../components/forms/PasswordInput'
import AuthNotice from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { useAuth } from '../../hooks/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useSignOut } from '../../hooks/useSignOut'
import { useToast } from '../../hooks/useToast'
import { PASSWORD_MIN_LENGTH, validatePasswordChangeForm } from '../../utils/validation'

export default function AccountSettings() {
  usePageTitle('Account settings')
  const { updatePassword } = useAuth()
  const signOut = useSignOut()
  const toast = useToast()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)

  const { errors, handleSubmit } = useFormValidation(validatePasswordChangeForm, async ({ password }, form) => {
    setError(null)
    setPending(true)
    const result = await updatePassword(password)
    setPending(false)
    if (result.error) setError(result.error)
    else {
      form.reset()
      toast.success('Your password was changed.')
    }
  })

  return (
    <>
      <PageHeader title="Account settings" description="Change your password or log out." />
      <div className="grid max-w-xl gap-6">
        <Card>
          <h2 className="font-display text-xl font-semibold text-navy">Change password</h2>
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
            <PasswordInput name="password" label="New password" autoComplete="new-password" hint={`At least ${PASSWORD_MIN_LENGTH} characters.`} error={errors.password} required />
            <PasswordInput name="confirmPassword" label="Confirm new password" autoComplete="new-password" error={errors.confirmPassword} required />
            <Button type="submit" leftIcon={KeyRound} loading={pending}>
              {pending ? 'Saving…' : 'Change password'}
            </Button>
          </form>
          {error && (
            <AuthNotice tone="error">
              <p>{error.message}</p>
            </AuthNotice>
          )}
        </Card>
        <Card>
          <h2 className="font-display text-xl font-semibold text-navy">Log out</h2>
          <p className="mt-2 text-sm text-body">You will need to log in again to upload or manage your resources.</p>
          <Button variant="secondary" leftIcon={LogOut} onClick={signOut} className="mt-5">
            Log out
          </Button>
        </Card>
      </div>
    </>
  )
}
