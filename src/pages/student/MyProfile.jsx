import { useState } from 'react'
import { Save } from 'lucide-react'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import PageHeader from '../../components/common/PageHeader'
import TextInput from '../../components/forms/TextInput'
import AuthNotice from '../../features/auth/AuthNotice'
import { useFormValidation } from '../../features/auth/useFormValidation'
import { useAuth } from '../../hooks/useAuth'
import { usePageTitle } from '../../hooks/usePageTitle'
import { useToast } from '../../hooks/useToast'
import { DISPLAY_NAME_MAX_LENGTH, validateProfileForm } from '../../utils/validation'

export default function MyProfile() {
  usePageTitle('My profile')
  const { user, profile, role, updateProfile } = useAuth()
  const toast = useToast()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)

  const { errors, handleSubmit } = useFormValidation(validateProfileForm, async ({ displayName }) => {
    setError(null)
    setPending(true)
    const result = await updateProfile({ displayName })
    setPending(false)
    if (result.error) setError(result.error)
    else toast.success('Your profile was saved.')
  })

  return (
    <>
      <PageHeader title="My profile" description="This is how your name appears on FreeNotesforU." />
      <Card className="max-w-xl">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <TextInput
            name="displayName"
            label="Name"
            autoComplete="name"
            defaultValue={profile?.display_name ?? ''}
            maxLength={DISPLAY_NAME_MAX_LENGTH}
            error={errors.displayName}
            required
          />
          <TextInput label="Email" value={user?.email ?? ''} readOnly disabled hint="Your sign-in email cannot be changed here." />
          <div>
            <p className="text-sm font-semibold text-navy">Account type</p>
            <Badge tone="brand" size="lg" className="mt-2 capitalize">
              {role ?? 'student'}
            </Badge>
          </div>
          <Button type="submit" leftIcon={Save} loading={pending}>
            {pending ? 'Saving…' : 'Save profile'}
          </Button>
        </form>
        {error && (
          <AuthNotice tone="error">
            <p>{error.message}</p>
          </AuthNotice>
        )}
      </Card>
    </>
  )
}
