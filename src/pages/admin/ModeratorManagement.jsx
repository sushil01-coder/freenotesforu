import { UserCog } from 'lucide-react'
import PlaceholderPage from '../../components/common/PlaceholderPage'

export default function ModeratorManagement() {
  return (
    <PlaceholderPage
      title="Moderator management"
      description="Appoint moderators and configure their permissions."
      phase={6}
      icon={UserCog}
    />
  )
}
