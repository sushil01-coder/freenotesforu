import { User } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function MyProfile() {
  return (
    <PlaceholderPage
      title="My profile"
      description="Manage your public profile details."
      phase={5}
      icon={User}
    />
  )
}
